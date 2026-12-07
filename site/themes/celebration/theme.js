// Beethoven, Ode to Joy (public domain), in C, an octave up.
const phrase = [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1]];

export default {
  id: "celebration",
  label: "Celebration",
  eyebrow: "A letter to celebrate",
  icon: "M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z",
  song: "Ode to Joy",
  particles: "confetti",
  motifs: ["sparkle", "balloon", "star", "hat"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ffd23f", "#ff5fa2", "#ffffff", "#ff9a3c", "#7fd8ff"], // festive multicolour
  melody: {
    bpm: 120,
    transpose: 12,
    notes: [...phrase, [64, 1.5], [62, 0.5], [62, 2], ...phrase, [62, 1.5], [60, 0.5], [60, 2]],
  },
};
