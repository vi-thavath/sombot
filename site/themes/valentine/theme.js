// Beethoven, Für Elise opening (public domain).
const turn = [[76, 0.5], [75, 0.5], [76, 0.5], [75, 0.5], [76, 0.5], [71, 0.5], [74, 0.5], [72, 0.5], [69, 1], [0, 0.5], [60, 0.5], [64, 0.5], [69, 0.5], [71, 1], [0, 0.5]];

export default {
  id: "valentine",
  label: "Valentine's Day",
  eyebrow: "For my Valentine",
  icon: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  song: "Für Elise",
  particles: "hearts",
  motifs: ["heart", "rose", "heart", "rose"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ff7a8f", "#ffb3c0", "#ffffff"],
  melody: {
    bpm: 120,
    notes: [
      ...turn, [64, 0.5], [68, 0.5], [71, 0.5], [72, 1], [0, 0.5], [64, 0.5],
      ...turn, [64, 0.5], [72, 0.5], [71, 0.5], [69, 2],
    ],
  },
};
