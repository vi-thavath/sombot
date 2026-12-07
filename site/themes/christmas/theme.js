// Jingle Bells chorus (public domain), in C, an octave up for the music box.
const opening = [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4]];

export default {
  id: "christmas",
  label: "Christmas",
  eyebrow: "A Christmas letter",
  icon: "M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2",
  song: "Jingle Bells",
  particles: "snow",
  motifs: ["tree", "gift", "star", "ornament", "snowflake"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ffffff", "#dfeee6"],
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
