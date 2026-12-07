// Vivaldi, "Spring" from The Four Seasons, opening theme (public domain). Mimosa is the day's flower.
export default {
  id: "womens-day",
  label: "Women's Day",
  eyebrow: "For Women's Day",
  icon: "M10 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M16 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M4 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M6.5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M13.5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  song: "Spring",
  particles: "petals",
  motifs: ["mimosa", "tulip", "leaf"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#f5c242", "#ffe08a", "#c3b2e3"],
  melody: {
    bpm: 112,
    notes: [
      [76, 1], [80, 1], [80, 1], [80, 1], [78, 0.5], [76, 0.5], [83, 3], [83, 0.5], [81, 0.5],
      [80, 1], [80, 1], [80, 1], [78, 0.5], [76, 0.5], [83, 3], [83, 0.5], [81, 0.5],
      [80, 1], [81, 0.5], [83, 0.5], [81, 1], [80, 1], [78, 2], [0, 2],
    ],
  },
};
