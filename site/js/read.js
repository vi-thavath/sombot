// The reading page: fetch the sealed letter, ask her question, open the envelope.

import { openLetter } from "./crypto.js";
import { openReply } from "./replylink.js";
import { offerReply } from "./reply.js";
import { fetchReply, usable } from "./replystore.js";
import { loadTheme, applyTheme } from "./themes.js";
import { createMusicBox } from "./music.js";
import { startParticles } from "./particles.js";
import { youtubeId, embedUrl, YT_ORIGIN, isSafeImage, isLetterId } from "./util.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const music = createMusicBox();
// A reply link is the letter's own link plus the sealed reply: ?l=<id>#r=<code>
const replyCode = params.has("l") && location.hash.startsWith("#r=") ? location.hash.slice(3) : null;
// ...or, when it was uploaded: ?l=<id>&reply=1
const uploaded = params.has("l") && params.has("reply");
const isReply = uploaded || replyCode !== null;
let theme, sky;
let afterOpening = null; // what appears under the letter once it is open: the thread, or "Write back"
let songPlayed = false;
let songId = null; // set when the letter carries a YouTube song: the music bar then drives that player

const setState = (s) => (document.body.dataset.state = s);

function showMessage(text, withWriteLink = false) {
  $("unlock").hidden = true;
  $("message").hidden = false;
  $("message-text").textContent = text;
  if (withWriteLink) {
    const a = document.createElement("a");
    a.href = "write.html";
    a.textContent = "Write one";
    $("message-text").append(" ", a);
  }
  setState("message");
}

// Preview from the writing page: it hands the sealed letter over with postMessage.
function waitForPreview() {
  if (!window.opener) throw new Error("Open the preview from the writing page.");
  return new Promise((resolve) => {
    addEventListener("message", (e) => {
      if (e.origin === location.origin && e.data?.type === "sombot-preview") resolve(e.data.sealed);
    });
    window.opener.postMessage({ type: "sombot-ready" }, location.origin);
  });
}

async function getSealed() {
  if (params.has("preview")) return waitForPreview();
  const id = params.get("l");
  if (id === null) return null;
  if (!isLetterId(id)) throw new Error("This link looks broken. Ask for it to be sent again.");
  const res = await fetch(`letters/${id}.json`, { cache: "no-store" });
  // The reply is whole in its link, so it opens even if the letter it answers was removed.
  if (res.status === 404 && replyCode !== null) return { question: "What was the answer to your letter's question?" };
  if (res.status === 404) throw new Error("This letter hasn't arrived yet. If it was just sent, wait a minute and reload.");
  if (!res.ok) throw new Error(`The letter couldn't be fetched (error ${res.status}). Reload to try again.`);
  return res.json();
}

const dated = (label, letter) => {
  const day = new Date(letter.writtenAt || NaN);
  return isNaN(day) ? label : `${label} · ${day.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}`;
};

function renderLetter(letter) {
  $("meta").textContent = dated(isReply ? "A reply" : theme.label, letter);
  $("dear").textContent = letter.to ? `Dear ${letter.to},` : "Hello, you,";
  $("body").textContent = letter.text || "";
  $("sign").textContent = letter.from || "";
  $("signoff").hidden = !letter.from;

  renderPhotos($("photos"), letter);

  const song = letter.song && youtubeId(`https://youtu.be/${letter.song}`);
  $("song").hidden = !song;
  if (song) {
    const frame = $("song-frame");
    // Ask the player to report its state, so the music bar shows play/pause truthfully.
    frame.addEventListener("load", () => frame.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "sombot" }), YT_ORIGIN), { once: true });
    frame.src = embedUrl(song, location.origin);
  }
}

// The other half of the exchange, on its own card under the letter.
function showThread(label, letter) {
  $("thread-meta").textContent = dated(label, letter);
  $("thread-dear").textContent = letter.to ? `Dear ${letter.to},` : "";
  $("thread-body").textContent = letter.text || "";
  $("thread-sign").textContent = letter.from || "";
  $("thread-signoff").hidden = !letter.from;
  renderPhotos($("thread-photos"), letter);
  $("thread").hidden = false;
}

function renderPhotos(box, letter) {
  const photos = Array.isArray(letter.photos) ? letter.photos.filter(isSafeImage) : [];
  box.replaceChildren(...photos.map((src, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-label", `Open photo ${i + 1}`);
    const img = document.createElement("img");
    img.src = src;
    img.alt = `Photo ${i + 1}`;
    btn.append(img);
    btn.addEventListener("click", () => {
      $("lightbox").querySelector("img").src = src;
      $("lightbox").showModal();
    });
    return btn;
  }));
  box.hidden = photos.length === 0;
}

// If the browser held the song back, point at the player: only a tap on it is sure to work.
function nudgeIfSilent() {
  if (songId) setTimeout(() => { $("song-nudge").hidden = songPlayed; }, 4000);
}

function showPlaying(on) {
  $("music").setAttribute("aria-pressed", String(on));
  $("music").setAttribute("aria-label", on ? "Pause music" : "Play music");
}

function setMusic(on) {
  if (songId) {
    const cmd = JSON.stringify({ event: "command", func: on ? "playVideo" : "pauseVideo", args: [] });
    $("song-frame").contentWindow?.postMessage(cmd, YT_ORIGIN);
  } else {
    on ? music.play(theme.melody) : music.stop();
  }
  showPlaying(on);
}

// The opening plays in full even with "reduce motion" on: it is the moment the letter opens.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// The card that rose out of the envelope grows into the letter: one continuous motion.
// A plain white "ghost" travels from the card's box to the letter's box while the envelope
// falls away beneath it; then the letter's lines fade in, top to bottom.
async function morphIntoLetter(letter) {
  const from = document.querySelector("#envelope .card-mini").getBoundingClientRect();
  renderLetter(letter);
  setState("morphing"); // the stage floats above the page; the letter is laid out but invisible
  $("letter").hidden = false;
  scrollTo(0, 0);
  const to = $("letter").getBoundingClientRect();
  $("envelope").classList.add("is-leaving");

  const ghost = document.createElement("div");
  ghost.className = "ghost";
  document.body.append(ghost);
  const box = (r, radius) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius });
  await ghost.animate([box(from, "12px"), box(to, "24px")], {
    duration: 750,
    easing: "cubic-bezier(.65, 0, .25, 1)",
    fill: "forwards",
  }).finished;

  setState("reading");
  $("letter").classList.add("entering");
  [...$("letter").children].forEach((el, i) => el.style.setProperty("--i", i));
  ghost.remove();
  $("music-bar").hidden = false;
  // A flurry as the letter opens, then a steady drift; shadowed so white snow shows on the white card.
  sky.setFront(true);
  sky.setDensity(0.85);
  sky.rush(4.5);
  nudgeIfSilent();
  await afterOpening?.();
}

async function openEnvelope(letter) {
  setState("opening");
  $("countdown").hidden = true;
  const env = $("envelope");
  // A YouTube song replaces the music box. It autoplays as the letter opens (her tap on
  // the seal counts); where the browser refuses, the music bar's play starts it.
  songId = (letter.song && youtubeId(`https://youtu.be/${letter.song}`)) || null;
  if (songId) $("music-name").textContent = "Our song";
  else setMusic(true);

  env.classList.add("is-breaking"); // 1 the seal swells, a ring ripples out
  await wait(260);
  env.classList.add("is-broken"); // 2 it cracks, sparks fly
  const s = $("unlock-btn").getBoundingClientRect();
  sky.burst(s.left + s.width / 2, s.top + s.height / 2);
  await wait(300);
  env.classList.add("is-open"); // 3 the flap flips open, the card slides up
  await wait(1150);
  await morphIntoLetter(letter); // 4 the card becomes the letter, the envelope falls away
}

function startCountdown(letter, opensAt) {
  setState("waiting");
  $("unlock").hidden = true;
  $("unlock-btn").disabled = true; // the seal stays shut until the countdown ends
  $("countdown").hidden = false;
  $("cd-date").textContent = new Date(opensAt).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" });
  const tick = () => {
    const left = opensAt - Date.now();
    if (left <= 0) {
      clearInterval(timer);
      openEnvelope(letter);
      return;
    }
    const s = Math.floor(left / 1000);
    const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    const pad = (n) => String(n).padStart(2, "0");
    $("cd-clock").textContent = `${d ? `${d}d ` : ""}${pad(h)}h ${pad(m)}m ${pad(s % 60)}s`;
  };
  const timer = setInterval(tick, 1000);
  tick();
}

async function onUnlock(e, sealed) {
  e.preventDefault();
  const btn = $("unlock-btn"); // the wax seal
  const env = $("envelope");
  const hint = $("unlock-hint");
  const answer = $("answer").value;
  if (!answer.trim()) {
    $("answer").focus();
    return;
  }
  const hintText = hint.textContent;
  btn.disabled = true;
  env.classList.add("checking");
  hint.textContent = "Checking…";
  $("unlock-error").textContent = "";
  let problem = "That's the right answer, but this reply link is damaged. Ask for it to be sent again.";
  const original = sealed.data ? await openLetter(sealed, answer) : null; // no data: a reply whose letter was removed
  let code = replyCode;
  if (uploaded && usable(original?.reply)) { // where the reply is kept is written inside the letter
    try {
      code = await fetchReply(original.reply, params.get("l"));
      if (code === null) problem = "That's the right answer, but the reply isn't there. It may have been removed.";
    } catch {
      problem = "That's the right answer, but the reply couldn't be fetched. Check the connection and tap the seal again.";
    }
  }
  const reply = code === null ? null : await openReply(code, params.get("l"), answer);
  const letter = isReply ? reply : original;
  btn.disabled = false;
  env.classList.remove("checking");
  hint.textContent = hintText;
  if (!letter) {
    env.classList.remove("shake");
    void env.offsetWidth; // restart the animation on every wrong try
    env.classList.add("shake");
    $("unlock-error").textContent = original
      ? problem
      : "That's not it. Try again.";
    $("answer").select();
    return;
  }
  $("answer").value = "";
  $("answer").blur();
  if (isReply) afterOpening = () => original && showThread("Your letter", original);
  else if (params.has("l")) {
    afterOpening = () => offerReply({ id: params.get("l"), letter, answer, showThread: (r) => showThread("Your reply", r) });
  }
  const opensAt = letter.openAt ? Date.parse(letter.openAt) : NaN;
  if (opensAt > Date.now()) startCountdown(letter, opensAt);
  else openEnvelope(letter);
}

async function begin(id) {
  theme = await loadTheme(id);
  applyTheme(theme);
  sky = startParticles($("sky"), theme.particles, theme.particleColors);
  $("sky").classList.add("front"); // in front of the envelope too: it covers most of the screen
  $("music-name").textContent = `${theme.song}, music box`;
}

async function main() {
  addEventListener("hashchange", () => location.reload()); // a reply link pasted over the open letter
  $("music").addEventListener("click", () => setMusic($("music").getAttribute("aria-pressed") !== "true"));
  // The YouTube player reports its state: 1 playing, 3 buffering, anything else stopped.
  addEventListener("message", (e) => {
    if (e.origin !== YT_ORIGIN || !songId) return;
    let data;
    try { data = JSON.parse(e.data); } catch { return; }
    const state = data?.info?.playerState;
    if (state === 1) {
      songPlayed = true;
      $("song-nudge").hidden = true;
      $("song").classList.remove("wanted");
    }
    if (typeof state === "number") showPlaying(state === 1 || state === 3);
  });
  $("song-nudge").addEventListener("click", () => {
    $("song-nudge").hidden = true;
    $("song").classList.add("wanted");
    $("song").scrollIntoView({ block: "center" });
    setMusic(true); // enough on some browsers; elsewhere the glowing player is one tap away
  });
  $("write-back").addEventListener("click", () => { $("song-nudge").hidden = true; }); // not over her writing
  $("lightbox").addEventListener("click", () => $("lightbox").close());

  let sealed;
  try {
    sealed = await getSealed();
  } catch (err) {
    await begin("celebration");
    showMessage(err.message);
    return;
  }

  await begin(sealed?.theme || "celebration");
  if (!sealed) {
    showMessage("There's no letter at this address.", true);
    return;
  }
  $("eyebrow").textContent = theme.eyebrow;
  $("question").textContent = sealed.question;
  if (isReply) {
    $("eyebrow").textContent = "A reply to your letter";
    $("headline").textContent = "You've got a letter back.";
    $("unlock-hint").textContent = "The answer you locked your own letter with. Then tap the seal.";
  }
  $("unlock").hidden = false;
  $("unlock").addEventListener("submit", (e) => onUnlock(e, sealed));
  setState("sealed");
}

main();
