// Uploaded replies live in their own public repo, one sealed file per letter: <letter id>.txt.
// The key for that repo (and nothing else) travels inside each sealed letter.

import { api, base64Utf8, validRepo } from "./publish.js";

const STORE = "sombot-gh-replies";

export function loadReplyKey() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
}
export function saveReplyKey(key) {
  try { localStorage.setItem(STORE, JSON.stringify(key)); return true; } catch { return false; }
}
export function forgetReplyKey() {
  try { localStorage.removeItem(STORE); } catch {}
}

// Gives up on a request after ms. (AbortSignal.timeout is missing on iPhones before iOS 16.)
function within(ms) {
  const stop = new AbortController();
  setTimeout(() => stop.abort(), ms);
  return stop.signal;
}

export const usable = (store) => Boolean(store?.token && validRepo(store.repo));

// Can this key write to that repo? A loose blob is the one write that changes nothing anyone sees.
const tryWrite = (repo, token) => api("POST", `/repos/${repo}/git/blobs`, token, { content: "sombot key check" });

// "Slow down" comes as 429, or as a 403 that has nothing to do with the key's rights.
async function rateLimited(res) {
  if (res.status === 429) return true;
  return res.status === 403 && /rate limit/i.test(await res.clone().text());
}

// Every letter carries this key, so it must work on the replies repo and must NOT work on the site.
// sites: the repository saved for one-tap sending and the one this page is served from.
export async function checkReplyKey({ token, repo }, sites) {
  if (!token) throw new Error("Paste the replies key first.");
  if (!validRepo(repo)) throw new Error("The repository should look like yourname/sombot-replies.");
  if (sites.some((s) => s.toLowerCase() === repo.toLowerCase())) throw new Error("Use a separate repository for replies, not the site's own.");
  // Every github.io page of one owner shares browser storage, and this key could publish a page there.
  const owner = (name) => name.split("/")[0].toLowerCase();
  if (sites.some((s) => owner(s) === owner(repo))) {
    throw new Error("Replies need another owner than your site, or a stolen replies key could reach your site's key. Put the repository in a free GitHub organization.");
  }
  const info = await api("GET", `/repos/${repo}`, token);
  if (info.status === 401) throw new Error("GitHub didn't accept the key.");
  if (!info.ok) throw new Error(`The key can't see ${repo}. Check the name and the key's repository access.`);
  if ((await info.json()).private) throw new Error(`${repo} is private. Make it public: replies are locked before they go there.`);
  const write = await tryWrite(repo, token);
  if (write.status === 409) throw new Error(`${repo} is empty. Add a README file to it, then save again.`);
  if (!write.ok) throw new Error(`The key can't add files to ${repo}. Give it Contents: Read and write.`);
  // Only a clear "no" from the site's repo will do: any other answer proves nothing.
  if (!sites.length || !sites.every(validRepo)) throw new Error("Which repository is the site in? Fill it in under One-tap sending first, or open this page on the live site.");
  for (const name of sites) {
    const site = await tryWrite(name, token);
    if (site.ok) throw new Error(`This key can also change ${name}. Make one that is limited to ${repo}: a copy goes inside every letter.`);
    if (![403, 404].includes(site.status) || await rateLimited(site)) {
      throw new Error(`Couldn't check that this key leaves ${name} alone. Wait a minute and try again.`);
    }
  }
}

// The sealed reply, or null when there is none yet. Throws when GitHub can't be reached (in time).
export async function fetchReply({ token, repo }, id, limit = 60000) {
  const signal = within(limit);
  const get = (key) => api("GET", `/repos/${repo}/contents/${id}.txt`, key, null, "application/vnd.github.raw+json", signal);
  let res = await get(token);
  if (res.status === 401 || res.status === 403) res = await get(null); // expired key: the repo is public anyway
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub answered with error ${res.status}.`);
  return res.text();
}

// "ok", "exists" (this letter already has a reply) or "refused" (the key no longer works).
export async function putReply({ token, repo }, id, code) {
  const res = await api("PUT", `/repos/${repo}/contents/${id}.txt`, token, { message: `Reply ${id}`, content: base64Utf8(code) },
    undefined, within(180000)); // photos on a slow connection take a while
  if (res.ok) return "ok";
  if (res.status === 422) return "exists"; // GitHub never replaces a file unless asked to
  if ([401, 403, 404].includes(res.status) && !await rateLimited(res)) return "refused";
  throw new Error(`GitHub answered with error ${res.status}.`);
}
