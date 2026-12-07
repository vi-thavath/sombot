// Jingle Bells chorus (public domain), in C, an octave up for the music box.
const opening = [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4]];

export default {
  id: "christmas",
  label: "Christmas",
  eyebrow: "A Christmas letter",
  glyph: "❄︎",
  particles: "snow",
  particleColors: ["#ffffff", "#f4ecdf", "#dfeee6"],
  melody: {
    bpm: 150,
    transpose: 12,
    notes: [
      ...opening,
      [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
      ...opening,
      [65, 1], [65, 1], [65, 1], [65, 1], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [67, 1], [67, 1], [65, 1], [62, 1], [60, 4],
    ],
  },
};
