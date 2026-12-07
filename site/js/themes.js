// Occasion themes. Each lives in themes/{id}/ with theme.css (colours) and theme.js
// (seal glyph, particles, melody). Adding a theme = one folder + one id here.

export const THEME_IDS = ["anniversary", "christmas", "valentine", "womens-day", "birthday", "celebration"];

const base = new URL("../themes/", import.meta.url);

export function loadThemeCss(id) {
  if (document.querySelector(`link[data-theme-css="${id}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL(`${id}/theme.css`, base).href;
  link.dataset.themeCss = id;
  document.head.append(link);
}

export async function loadTheme(id) {
  if (!THEME_IDS.includes(id)) id = "celebration";
  loadThemeCss(id);
  const mod = await import(new URL(`${id}/theme.js`, base).href);
  return mod.default;
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme.id;
  document.querySelectorAll(".glyph").forEach((el) => (el.textContent = theme.glyph));
}
