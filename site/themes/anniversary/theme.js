// Pachelbel's Canon in D (public domain): the descending line over its bass, then the chords broken.
const line = [[[78, 62], 2], [[76, 57], 2], [[74, 59], 2], [[73, 54], 2], [[71, 55], 2], [[69, 50], 2], [[71, 55], 2], [[73, 57], 2]];
const arp = (r) => [r, r + 4, r + 7, r + 12].map((m) => [m, 0.5]);
const minor = (r) => [r, r + 3, r + 7, r + 12].map((m) => [m, 0.5]);

export default {
  id: "anniversary",
  label: "Wedding anniversary",
  eyebrow: "For our anniversary",
  icon: "M3 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M11 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0",
  song: "Canon in D",
  particles: "wedding",
  motifs: ["rings", "heart", "strawberry", "flute", "cake"], // background wallpaper objects (js/motifs.js)
  particleColors: ["#ffffff", "#ffe6ee", "#ffffff", "#f3d38a", "#ffd28a"], // white petals and gold read on pink
  melody: {
    bpm: 66,
    notes: [...line, ...arp(62), ...arp(57), ...minor(59), ...minor(54), ...arp(55), ...arp(62), ...arp(55), ...arp(57)],
  },
};
