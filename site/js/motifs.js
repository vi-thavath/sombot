// Line-drawn objects for each occasion's background wallpaper (24x24 stroke paths).
// Drawn faint and tone-on-tone, like gift wrap: they set the occasion without competing.

export const M = {
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  rings: "M3 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M11 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0",
  cake: "M4 20h16 M5 20v-7h14v7 M5 16c2 1.5 4 1.5 7 0s5-1.5 7 0 M12 13V9 M12 6.5c.8-.8.8-1.8 0-2.5c-.8.7-.8 1.7 0 2.5",
  flute: "M9 3h6l-.6 6a2.4 2.4 0 0 1-4.8 0z M12 11.4V20 M9 21h6",
  tree: "M12 3l5 6h-3l4 5h-3l4 5H5l4-5H6l4-5H7z M12 19v2",
  gift: "M4 10h16v10H4z M3 7h18v3H3z M12 7v13 M12 7c-2-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3-2-5 1",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  ornament: "M6 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M10 8V6h4v2 M12 6V4 M6.5 12.5h11",
  snowflake: "M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2",
  rose: "M12 21v-7 M8 10a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M10.5 10a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0 M12 18c-2 0-3.5-1-4-2.5 M12 17c2 0 3.5-1 4-2.5",
  mimosa: "M10 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M16 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M4 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M6.5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M13.5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  tulip: "M12 21V12 M12 12c-3 0-5-2-5-6l2.5 2L12 4l2.5 4L17 6c0 4-2 6-5 6z M12 17c-2 0-4-1-5-3 2 0 4 1 5 3z",
  leaf: "M5 19C5 10 11 5 19 5c0 8-5 14-14 14z M5 19l8-8",
  balloon: "M12 3c3.3 0 5.5 2.6 5.5 5.8 0 3.6-2.8 6.7-5.5 6.7S6.5 12.4 6.5 8.8C6.5 5.6 8.7 3 12 3z M11 15.5h2l-1 1.5z M12 17c0 2-1.5 2.5-1 4",
  hat: "M12 3l6 17H6z M8.5 13h7 M7.3 16.5h9.4",
  firework: "M5 21c1.2-5 4-8.6 8.4-10.6M15 3v2.6M15 12.4V15M9.6 8.4h2.6M17.8 8.4h2.6M11.2 4.6l1.8 1.8M17 10.4l1.8 1.8M17 6.4l1.8-1.8",
  clock: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 7v5l3 2",
  sparkle: "M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z",
  sunflower: "M8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0 M16.1 10.6Q22.6 12.0 16.1 13.4 M15.9 13.9Q19.5 19.5 13.9 15.9 M13.4 16.1Q12.0 22.6 10.6 16.1 M10.1 15.9Q4.5 19.5 8.1 13.9 M7.9 13.4Q1.4 12.0 7.9 10.6 M8.1 10.1Q4.5 4.5 10.1 8.1 M10.6 7.9Q12.0 1.4 13.4 7.9 M13.9 8.1Q19.5 4.5 15.9 10.1",
  strawberry: "M12 21c-4 0-7-4.2-7-8.2C5 10.4 6.8 9 9 9h6c2.2 0 4 1.4 4 3.8 0 4-3 8.2-7 8.2z M8.6 9 7.2 6.4l3 .9L12 4.8l1.8 2.5 3-.9L15.4 9 M10 13.2h.01 M14 13.2h.01 M12 16h.01 M9.6 17.2h.01 M14.4 17.2h.01",
};

// Seven placements in a 300x300 tile: [x, y, size px, rotation deg]. Spread so the repeat
// reads as scattered, not as a grid.
const SPOTS = [[18, 20, 46, -12], [150, 6, 38, 10], [232, 92, 50, -6], [92, 108, 40, 18], [8, 190, 42, 8], [170, 196, 48, -16], [262, 250, 34, 12]];

// An SVG tile (as a CSS url()) of the given objects, cycled through the placements.
export function motifTile(names, stroke = "#ffffff", opacity = 0.12) {
  const shapes = SPOTS.map(([x, y, size, rot], i) => {
    const d = M[names[i % names.length]];
    const k = size / 24;
    return `<g transform="translate(${x} ${y}) rotate(${rot} ${size / 2} ${size / 2}) scale(${k})"><path d="${d}" vector-effect="non-scaling-stroke"/></g>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">` +
    `<g fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${shapes}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
