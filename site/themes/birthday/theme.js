// Happy Birthday to You (public domain since 2016), in C.
export default {
  id: "birthday",
  label: "Birthday",
  eyebrow: "A birthday letter",
  icon: "M4 20h16 M5 20v-7h14v7 M5 16c2 1.5 4 1.5 7 0s5-1.5 7 0 M12 13V9 M12 6.5c.8-.8.8-1.8 0-2.5c-.8.7-.8 1.7 0 2.5",
  song: "Happy Birthday",
  particles: "confetti",
  motifs: ["cake", "balloon", "gift", "hat"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ff7a59", "#f6c445", "#ffffff", "#a3d3d4"],
  melody: {
    bpm: 108,
    notes: [
      [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
      [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
      [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
      [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 3],
    ],
  },
};
