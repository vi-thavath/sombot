// Letter encryption. Runs unchanged in the browser and in Node 22 (globalThis.crypto).
// Changing any constant or normaliseAnswer breaks every letter already sent.

const ITERATIONS = 600000;
const enc = new TextEncoder();
const dec = new TextDecoder();

// "Phnom Penh " and "phnompenh" give the same key.
export function normaliseAnswer(answer) {
  return answer.normalize("NFKC").toLowerCase().replace(/\s+/gu, "");
}

// Chunked: spreading a multi-megabyte photo letter into one call overflows the stack.
export function toB64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(s);
}
export const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function deriveKey(answer, salt) {
  const base = await crypto.subtle.importKey(
    "raw", enc.encode(normaliseAnswer(answer)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

// letter: any JSON-serialisable object. question and theme are stored in clear.
export async function sealLetter(letter, question, answer, theme = "celebration") {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(answer, salt);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(letter)));
  return { v: 1, theme, question, salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(data)) };
}

// Returns the letter, or null when the answer is wrong.
export async function openLetter(sealed, answer) {
  const key = await deriveKey(answer, fromB64(sealed.salt));
  try {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromB64(sealed.iv) }, key, fromB64(sealed.data));
    return JSON.parse(dec.decode(plain));
  } catch {
    return null;
  }
}
