// A reply travels inside its own link: #r=<ciphertext>. Nothing is uploaded, and browsers never
// send the part after # to a server. Same key derivation as a letter, with its own salt.
// Layout before base64: format(1) | salt(16) | iv(12) | AES-GCM(JSON, deflated when format = 1).

import { deriveKey, toB64, fromB64 } from "./crypto.js";

// Telegram cuts a message at 4096 characters, so a longer link would arrive broken.
export const MAX_LINK = 4000;
const HEAD = 1 + 16 + 12;
const TAG = 16;
const END = "z"; // chat apps drop punctuation from the end of a link, so always end on a letter

const bound = (id) => new TextEncoder().encode(`sombot-reply:${id}`); // opens only beside its own letter

async function through(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

async function pack(reply) {
  const raw = new TextEncoder().encode(JSON.stringify(reply));
  if (typeof CompressionStream === "undefined") return [0, raw];
  return [1, await through(raw, new CompressionStream("deflate-raw"))];
}

// How long the #r= part will be, without the slow key derivation.
export async function sealedLength(reply) {
  const [, body] = await pack(reply);
  return Math.ceil(((HEAD + body.length + TAG) * 4) / 3) + END.length;
}

export async function sealReply(reply, id, answer) {
  const [format, body] = await pack(reply);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(answer, salt);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: bound(id) }, key, body));
  const all = new Uint8Array(HEAD + data.length);
  all.set([format]);
  all.set(salt, 1);
  all.set(iv, 17);
  all.set(data, HEAD);
  // No + _ * ~: some chat apps turn those into spaces or bold/italic.
  return toB64(all).replace(/=+$/, "").replace(/\+/g, "-") + END;
}

// Returns the reply, or null when the answer is wrong or the link is damaged.
export async function openReply(code, id, answer) {
  try {
    const clean = decodeURIComponent(code).replace(/[^A-Za-z0-9]+$/, "");
    if (!clean.endsWith(END)) return null;
    const all = fromB64(clean.slice(0, -END.length).replace(/-/g, "+"));
    const key = await deriveKey(answer, all.slice(1, 17));
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: all.slice(17, HEAD), additionalData: bound(id) }, key, all.slice(HEAD));
    const raw = all[0] === 1 ? await through(new Uint8Array(plain), new DecompressionStream("deflate-raw")) : plain;
    return JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return null;
  }
}
