// Small helpers shared by the writing and reading pages.

// Accepts youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID. Returns the 11-char id or null.
export function youtubeId(link) {
  try {
    const u = new URL(String(link).trim());
    const host = u.hostname.replace(/^(www|m|music)\./, "");
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      id = u.searchParams.get("v") || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || "") ? id : null;
  } catch {
    return null;
  }
}

export const YT_ORIGIN = "https://www.youtube-nocookie.com";

// enablejsapi lets the page's music bar play and pause it; autoplay starts it as the seal breaks.
export const embedUrl = (id, origin) =>
  `${YT_ORIGIN}/embed/${id}?rel=0&playsinline=1&autoplay=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`;

// Photos travel inside the letter as data URLs; anything else is dropped, never rendered.
export const isSafeImage = (s) =>
  typeof s === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);

// 12 chars from a 32-letter alphabet without look-alikes (no l, o, 0, 1).
export function newLetterId() {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => abc[b % 32]).join("");
}

export const isLetterId = (id) => /^[a-z0-9]{6,32}$/.test(id || "");
