// A small music box synthesised with Web Audio: no audio files, nothing to license.
// A melody is { bpm, transpose?, notes: [[midi | [midi, ...] | 0 (rest), beats], ...] }.

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);
const VOLUME = 0.16;

export function createMusicBox() {
  let ctx, master, timer = null;
  let playing = false;

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = VOLUME;
    // A short feedback echo stands in for the resonance of a wooden box.
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.21;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2400;
    master.connect(ctx.destination);
    master.connect(delay);
    delay.connect(tone);
    tone.connect(feedback);
    feedback.connect(delay);
    tone.connect(ctx.destination);
    document.addEventListener("visibilitychange", () => {
      if (!playing) return;
      document.hidden ? ctx.suspend() : ctx.resume();
    });
  }

  // Fundamental plus two quiet overtones, each with a fast attack and a bell-like decay.
  function pluck(midi, t) {
    const f = freq(midi);
    for (const [harmonic, level, decay] of [[1, 1, 1.5], [2, 0.3, 0.6], [3, 0.1, 0.3]]) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.frequency.value = f * harmonic;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(env).connect(master);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    }
  }

  function play(melody) {
    if (!ctx) setup();
    stop();
    ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(VOLUME, ctx.currentTime);
    playing = true;
    const beat = 60 / melody.bpm;
    const transpose = melody.transpose || 0;
    let i = 0;
    let next = ctx.currentTime + 0.1;
    // Schedule a little ahead of the clock so timer jitter never makes notes late.
    const tick = () => {
      while (next < ctx.currentTime + 0.3) {
        if (i >= melody.notes.length) {
          i = 0;
          next += beat * 2; // breathe before the melody loops
          continue;
        }
        const [pitch, beats] = melody.notes[i++];
        for (const m of [].concat(pitch)) if (m > 0) pluck(m + transpose, next);
        next += beats * beat;
      }
    };
    tick();
    timer = setInterval(tick, 100);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    if (ctx && playing) master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    playing = false;
  }

  return { play, stop, get playing() { return playing; } };
}
