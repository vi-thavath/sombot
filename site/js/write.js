// The writing page: compose, lock in the browser, hand back a file and a link.

import { sealLetter, normaliseAnswer } from "./crypto.js";
import { THEME_IDS, loadTheme, applyTheme, iconSvg } from "./themes.js";
import { startParticles } from "./particles.js";
import { youtubeId, newLetterId } from "./util.js";
import { loadSettings, saveSettings, forgetSettings, guessRepo, checkSettings, publishLetter, waitUntilLive } from "./publish.js";

const $ = (id) => document.getElementById(id);
const MAX_PHOTOS = 6;
const PHOTO_EDGE = 1280;
const themes = {};
let current, sky;
let photos = [];
let sealed = null, letterId = null, unsaved = false;

// ---------- Occasion picker ----------
function pickTheme(id) {
  current = themes[id];
  applyTheme(current);
  document.querySelectorAll(".occasion").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.id === id)));
  sky?.stop();
  sky = startParticles($("sky"), current.particles, current.particleColors);
}

function buildPicker() {
  const box = $("occasions");
  box.setAttribute("role", "radiogroup");
  box.setAttribute("aria-label", "Occasion");
  for (const id of THEME_IDS) {
    const t = themes[id];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "occasion";
    b.dataset.id = id;
    b.dataset.theme = id; // the button wears its own theme's colours
    b.setAttribute("role", "radio");
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.append(iconSvg(t.icon));
    b.append(dot, t.label);
    b.addEventListener("click", () => pickTheme(id));
    box.append(b);
  }
}

// ---------- Photos ----------
async function shrink(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, PHOTO_EDGE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

function drawThumbs() {
  $("thumbs").replaceChildren(...photos.map((src, i) => {
    const wrap = document.createElement("div");
    wrap.className = "thumb";
    const img = document.createElement("img");
    img.src = src;
    img.alt = `Photo ${i + 1}`;
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", `Remove photo ${i + 1}`);
    del.addEventListener("click", () => { photos.splice(i, 1); drawThumbs(); });
    wrap.append(img, del);
    return wrap;
  }));
  document.querySelector(".file-btn").hidden = photos.length >= MAX_PHOTOS;
}

// Shrinking a phone photo takes a moment each, so show how far along it is.
// Sealing waits for it: a letter sealed halfway would go out with photos missing.
function showProgress(done, total) {
  const busy = done < total;
  $("photo-progress").hidden = !busy;
  document.querySelector(".file-btn").classList.toggle("busy", busy);
  $("photo-input").disabled = busy;
  $("seal-btn").disabled = busy;
  $("seal-btn").textContent = busy ? "Adding photos…" : "Seal the letter";
  $("photo-bar").style.width = `${Math.round((done / total) * 100)}%`;
  $("photo-progress-text").textContent = `Adding photo ${Math.min(done + 1, total)} of ${total}…`;
}

async function addPhotos(files) {
  $("compose-error").textContent = "";
  const room = MAX_PHOTOS - photos.length;
  if (files.length > room) $("compose-error").textContent = `A letter holds up to ${MAX_PHOTOS} photos.`;
  const todo = files.slice(0, Math.max(0, room));
  for (let i = 0; i < todo.length; i++) {
    showProgress(i, todo.length);
    try {
      photos.push(await shrink(todo[i]));
      drawThumbs(); // each photo appears as soon as it's ready
    } catch {
      $("compose-error").textContent = `"${todo[i].name}" couldn't be read as a photo. Try a JPEG or PNG.`;
    }
  }
  showProgress(todo.length, todo.length || 1);
  drawThumbs();
}

// ---------- Site address ----------
function defaultSite() {
  try {
    const saved = localStorage.getItem("sombot-site");
    if (saved) return saved;
  } catch {}
  return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? "" : new URL("./", location.href).href;
}

function letterLink(id) {
  let site = $("site").value.trim() || new URL("./", location.href).href;
  if (!site.endsWith("/")) site += "/";
  return new URL(`?l=${id}`, site).href;
}

// ---------- Seal ----------
function validate() {
  const text = $("text").value.trim();
  const question = $("question").value.trim();
  const answer = $("answer").value;
  if (!text) return ["text", "Write something in the letter first."];
  if (!question) return ["question", "Add a question only she can answer."];
  if (normaliseAnswer(answer).length < 3) return ["answer", "The answer needs at least 3 letters or numbers."];
  if (normaliseAnswer(answer) !== normaliseAnswer($("answer2").value)) return ["answer2", "The two answers don't match."];
  if ($("song").value.trim() && !youtubeId($("song").value)) return ["song", "That doesn't look like a YouTube link. Paste the link from YouTube's Share button."];
  return null;
}

async function onSeal(e) {
  e.preventDefault();
  const problem = validate();
  if (problem) {
    $("compose-error").textContent = problem[1];
    $(problem[0]).focus();
    return;
  }
  $("compose-error").textContent = "";
  const btn = $("seal-btn");
  btn.disabled = true;
  btn.textContent = "Sealing…";
  const openAt = $("open-at").value ? new Date($("open-at").value).toISOString() : null;
  const letter = {
    v: 1,
    to: $("to").value.trim(),
    from: $("from").value.trim(),
    text: $("text").value.trim(),
    photos,
    song: youtubeId($("song").value) || null,
    openAt,
    writtenAt: new Date().toISOString(),
  };
  sealed = await sealLetter(letter, $("question").value.trim(), $("answer").value, current.id);
  letterId = newLetterId();
  btn.disabled = false;
  btn.textContent = "Seal the letter";

  $("link").value = letterLink(letterId);
  $("file-name").textContent = `${letterId}.json`;
  $("done-title").textContent = "Sealed.";
  $("compose").hidden = true;
  $("done").hidden = false;
  scrollTo(0, 0);
  publishFlow();
}

// ---------- One-tap sending ----------
// With a saved key, the sealed letter goes straight into the repo, then the page watches
// the site until her link works. Without one (or if GitHub says no), the manual steps show.
async function publishFlow() {
  const settings = loadSettings();
  const status = $("publish-status");
  const showManual = (on) => { $("manual-title").hidden = $("manual-steps").hidden = !on; };
  const show = (text, cls = "") => { status.textContent = text; status.className = `publish-status ${cls}`.trim(); };
  showManual(!settings.token);
  status.hidden = !settings.token;
  if (!settings.token) return;

  const id = letterId;
  show("Publishing…");
  $("again").disabled = true; // stay here until GitHub answers, so a failure is seen
  try {
    await publishLetter(settings, id, sealed);
  } catch (err) {
    show(err.message, "bad");
    showManual(true);
    return;
  } finally {
    $("again").disabled = false;
  }
  unsaved = false;
  $("done-title").textContent = "Sealed and sent.";
  show("Published. Her link works in about a minute.");
  const site = new URL($("link").value);
  if (site.origin !== location.origin) return; // another site can't be checked from here
  const live = await waitUntilLive(new URL(`letters/${id}.json`, site).href);
  if (letterId !== id) return; // already writing the next one
  show(live ? "Live now. Send her the link." : "GitHub is still updating. The link will work shortly.", live ? "ok" : "");
}

function showSendingState() {
  const s = loadSettings();
  $("sending-state").textContent = s.token ? "· on" : "";
  $("gh-token").value = "";
  $("gh-token").placeholder = s.token ? "Saved on this device" : "github_pat_…";
  $("gh-repo").value = s.repo || guessRepo();
  $("gh-forget").hidden = !s.token;
}

async function saveKey() {
  const token = $("gh-token").value.trim() || loadSettings().token;
  const repo = $("gh-repo").value.trim();
  $("gh-note").textContent = "Checking the key with GitHub…";
  try {
    await checkSettings({ token, repo });
  } catch (err) {
    $("gh-note").textContent = err.message;
    return;
  }
  $("gh-note").textContent = saveSettings({ token, repo })
    ? `Saved. Sealing now publishes the letter to ${repo}.`
    : "This browser won't keep the key (a private window?). Use a normal window.";
  showSendingState();
}

function download() {
  const blob = new Blob([JSON.stringify(sealed)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${letterId}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  unsaved = false;
}

function preview() {
  // A fresh address each time, so the browser never shows a saved copy of an older page.
  const win = window.open(`./?preview=1&t=${Date.now()}`, "_blank");
  if (!win) {
    $("preview").textContent = "Allow pop-ups, then try again";
    return;
  }
  const hand = (e) => {
    if (e.source !== win || e.origin !== location.origin || e.data?.type !== "sombot-ready") return;
    win.postMessage({ type: "sombot-preview", sealed }, location.origin);
    removeEventListener("message", hand);
  };
  addEventListener("message", hand);
}

function writeAnother() {
  if (unsaved && !confirm("This letter hasn't been downloaded or published. Discard it and write another?")) return;
  unsaved = false;
  $("compose").reset();
  photos = [];
  drawThumbs();
  sealed = letterId = null;
  $("site").value = defaultSite();
  showSendingState();
  $("done").hidden = true;
  $("compose").hidden = false;
  pickTheme(current.id);
}

async function main() {
  for (const id of THEME_IDS) themes[id] = await loadTheme(id);
  buildPicker();
  pickTheme("anniversary");
  drawThumbs();

  $("site").value = defaultSite();
  $("site").addEventListener("change", () => {
    try { localStorage.setItem("sombot-site", $("site").value.trim()); } catch {}
  });
  $("photo-input").addEventListener("change", (e) => { addPhotos([...e.target.files]); e.target.value = ""; });
  $("compose").addEventListener("input", () => (unsaved = true));
  $("compose").addEventListener("submit", onSeal);
  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("link").value); } catch { $("link").select(); }
    $("copy").textContent = "Copied";
    setTimeout(() => ($("copy").textContent = "Copy"), 1600);
  });
  showSendingState();
  $("gh-save").addEventListener("click", saveKey);
  $("gh-forget").addEventListener("click", () => {
    forgetSettings();
    $("gh-note").textContent = "Key removed from this device.";
    showSendingState();
  });
  $("download").addEventListener("click", download);
  $("preview").addEventListener("click", preview);
  $("again").addEventListener("click", writeAnother);
  addEventListener("beforeunload", (e) => { if (unsaved) e.preventDefault(); });
}

main();
