// Occasion themes. Each lives in themes/{id}/ with theme.css (colours) and theme.js
// (seal icon, particles, melody). Adding a theme = one folder + one id here.

export const THEME_IDS = ["anniversary", "christmas", "valentine", "womens-day", "birthday", "new-year", "celebration"];

import { motifTile } from "./motifs.js";

const base = new URL("../themes/", import.meta.url);
const SVG = "http://www.w3.org/2000/svg";

export function loadThemeCss(id) {
  const existing = document.querySelector(`link[data-theme-css="${id}"]`);
  if (existing) return existing.loaded;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL(`${id}/theme.css`, base).href;
  link.dataset.themeCss = id;
  link.loaded = new Promise((resolve) => {
    link.onload = resolve;
    link.onerror = resolve; // fall back to base.css colours rather than hang
  });
  document.head.append(link);
  return link.loaded;
}

export async function loadTheme(id) {
  if (!THEME_IDS.includes(id)) id = "celebration";
  const [mod] = await Promise.all([import(new URL(`${id}/theme.js`, base).href), loadThemeCss(id)]);
  return mod.default;
}

// A 24x24 line icon, stroked in the current text colour.
export function iconSvg(path, size = 24) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(SVG, "path");
  p.setAttribute("d", path);
  svg.append(p);
  return svg;
}

export function applyTheme(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  document.querySelectorAll(".seal-icon").forEach((el) => el.replaceChildren(iconSvg(theme.icon)));
  // The envelope's inside is a small repeat of the occasion's icon in its accent colour.
  const accent = getComputedStyle(root).getPropertyValue("--accent").trim() || "#ffffff";
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="-9 -9 42 42">` +
    `<path d="${theme.icon}" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></svg>`;
  root.style.setProperty("--liner-tile", `url("data:image/svg+xml,${encodeURIComponent(tile)}")`);
  // The background: a faint gift-wrap scatter of the occasion's objects.
  root.style.setProperty("--motif-tile", motifTile(theme.motifs || ["sparkle"]));
  // The same objects as a watermark on the white letter, in a light tint of the occasion colour.
  const field = getComputedStyle(root).getPropertyValue("--field").trim() || "#161618";
  root.style.setProperty("--letter-motif", motifTile(theme.motifs || ["sparkle"], field, 0.09));
}
