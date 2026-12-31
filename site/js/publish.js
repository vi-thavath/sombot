// One-tap sending: publish a sealed letter straight into the repo through GitHub's API,
// using a key the writer pastes once. The key stays in this browser's storage and is only
// ever sent to api.github.com (the page's CSP allows no other destination).

const STORE = "sombot-gh";
const API = "https://api.github.com";

export function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORE, JSON.stringify(settings));
    return true;
  } catch {
    return false; // private window or storage blocked: the key can't be remembered
  }
}

export function forgetSettings() {
  try { localStorage.removeItem(STORE); } catch {}
}

// https://vi-thavath.github.io/sombot/write.html -> "vi-thavath/sombot"
export function guessRepo(href = location.href) {
  const u = new URL(href);
  const user = (u.hostname.match(/^([\w-]+)\.github\.io$/) || [])[1];
  const first = u.pathname.split("/").filter(Boolean)[0];
  return user && first && !first.endsWith(".html") ? `${user}/${first}` : "";
}

export const validRepo = (repo) => /^[\w.-]+\/[\w.-]+$/.test(repo || "");

export function base64Utf8(text) {
  const bytes = new TextEncoder().encode(text);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// One request to GitHub. Throws only when it can't be reached.
export function api(method, path, token, body, accept = "application/vnd.github+json", signal) {
  const headers = { Accept: accept, "X-GitHub-Api-Version": "2022-11-28" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store", signal });
}

async function call(method, path, token, body) {
  try {
    return await api(method, path, token, body);
  } catch {
    throw new Error("Couldn't reach GitHub. Check the connection, or download the file and upload it instead.");
  }
}

function explain(status, repo) {
  if (status === 401) return "GitHub didn't accept the key. It may have expired: make a new one under One-tap sending.";
  if (status === 403 || status === 404) return `The key can't add files to ${repo}. Give it Contents: Read and write on that repository.`;
  if (status === 422) return "GitHub refused the file (a letter with this link may already exist). Seal the letter again for a new link.";
  return `GitHub answered with error ${status}. Download the file and upload it instead.`;
}

// Checks the key can see the letters folder before it is saved.
export async function checkSettings({ token, repo }) {
  if (!token) throw new Error("Paste the key first.");
  if (!validRepo(repo)) throw new Error("The repository should look like yourname/sombot.");
  const res = await call("GET", `/repos/${repo}/contents/site/letters`, token);
  if (!res.ok) throw new Error(explain(res.status, repo));
}

export async function publishLetter({ token, repo }, id, sealed) {
  if (!validRepo(repo)) throw new Error("The repository should look like yourname/sombot.");
  const res = await call("PUT", `/repos/${repo}/contents/site/letters/${id}.json`, token, {
    message: `Add letter ${id}`,
    content: base64Utf8(JSON.stringify(sealed)),
    branch: "main",
  });
  if (!res.ok) throw new Error(explain(res.status, repo));
}

// Resolves true once the site serves the letter (GitHub takes about a minute to deploy),
// false if it hasn't after `limit` ms.
export async function waitUntilLive(fileUrl, { every = 8000, limit = 240000 } = {}) {
  const until = Date.now() + limit;
  while (Date.now() < until) {
    try {
      const res = await fetch(`${fileUrl}?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, every));
  }
  return false;
}
