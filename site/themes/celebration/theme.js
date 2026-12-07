// Beethoven, Ode to Joy (public domain), in C, an octave up.
const phrase = [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1]];

export default {
  id: "celebration",
  label: "Celebration",
  eyebrow: "A letter to celebrate",
  glyph: "✦",
  particles: "confetti",
  particleColors: ["#d9b45a", "#4fb3a3", "#f6f0e2", "#1f7a6d"],
  melody: {
    bpm: 120,
    transpose: 12,
    notes: [...phrase, [64, 1.5], [62, 0.5], [62, 2], ...phrase, [62, 1.5], [60, 0.5], [60, 2]],
  },
};
