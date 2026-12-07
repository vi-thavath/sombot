// Auld Lang Syne (traditional, public domain), in C, an octave up.
export default {
  id: "new-year",
  label: "New Year",
  eyebrow: "A letter for the new year",
  icon: "M5 21c1.2-5 4-8.6 8.4-10.6M15 3v2.6M15 12.4V15M9.6 8.4h2.6M17.8 8.4h2.6M11.2 4.6l1.8 1.8M17 10.4l1.8 1.8M17 6.4l1.8-1.8",
  song: "Auld Lang Syne",
  particles: "fireworks",
  motifs: ["firework", "flute", "clock", "star"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ffd76a", "#e4e8f0", "#ffffff", "#f5c242"], // gold and silver
  melody: {
    bpm: 92,
    transpose: 12,
    notes: [
      [55, 1], [60, 1.5], [60, 0.5], [60, 1], [64, 1], [62, 1.5], [60, 0.5], [62, 1], [64, 1],
      [60, 1.5], [60, 0.5], [64, 1], [67, 1], [69, 3], [69, 1],
      [67, 1.5], [64, 0.5], [64, 1], [60, 1], [62, 1.5], [60, 0.5], [62, 1], [64, 1],
      [60, 1.5], [57, 0.5], [57, 1], [55, 1], [60, 3],
    ],
  },
};
