// Happy Birthday to You (public domain since 2016), in C.
export default {
  id: "birthday",
  label: "Birthday",
  eyebrow: "A birthday letter",
  icon: "M8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0 M16.1 10.6Q22.6 12.0 16.1 13.4 M15.9 13.9Q19.5 19.5 13.9 15.9 M13.4 16.1Q12.0 22.6 10.6 16.1 M10.1 15.9Q4.5 19.5 8.1 13.9 M7.9 13.4Q1.4 12.0 7.9 10.6 M8.1 10.1Q4.5 4.5 10.1 8.1 M10.6 7.9Q12.0 1.4 13.4 7.9 M13.9 8.1Q19.5 4.5 15.9 10.1", // her favourite flower
  song: "Happy Birthday",
  particles: "sunflowers",
  motifs: ["sunflower", "strawberry", "cake", "balloon", "sunflower", "gift"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ffc93c", "#ffb000", "#ffe08a", "#ffffff"],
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
