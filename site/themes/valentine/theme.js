// Beethoven, Für Elise opening (public domain).
const turn = [[76, 0.5], [75, 0.5], [76, 0.5], [75, 0.5], [76, 0.5], [71, 0.5], [74, 0.5], [72, 0.5], [69, 1], [0, 0.5], [60, 0.5], [64, 0.5], [69, 0.5], [71, 1], [0, 0.5]];

export default {
  id: "valentine",
  label: "Valentine's Day",
  eyebrow: "For my Valentine",
  glyph: "♥︎",
  particles: "hearts",
  particleColors: ["#ff8fa3", "#e04a64", "#ffc2cc", "#ffffff"],
  melody: {
    bpm: 120,
    notes: [
      ...turn, [64, 0.5], [68, 0.5], [71, 0.5], [72, 1], [0, 0.5], [64, 0.5],
      ...turn, [64, 0.5], [72, 0.5], [71, 0.5], [69, 2],
    ],
  },
};
