// The reading page: fetch the sealed letter, ask her question, open the envelope.

import { openLetter } from "./crypto.js";
import { loadTheme, applyTheme } from "./themes.js";
import { createMusicBox } from "./music.js";
import { startParticles } from "./particles.js";
import { youtubeId, embedUrl, YT_ORIGIN, isSafeImage, isLetterId } from "./util.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const music = createMusicBox();
let theme, sky;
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
  if (res.status === 404) throw new Error("This letter hasn't arrived yet. If it was just sent, wait a minute and reload.");
  if (!res.ok) throw new Error(`The letter couldn't be fetched (error ${res.status}). Reload to try again.`);
  return res.json();
}

function renderLetter(letter) {
  const date = letter.writtenAt
    ? new Date(letter.writtenAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
    : "";
  $("meta").textContent = [theme.label, date].filter(Boolean).join(" · ");
  $("dear").textContent = letter.to ? `Dear ${letter.to},` : "Hello, you,";
  $("body").textContent = letter.text || "";
  $("sign").textContent = letter.from || "";
  $("signoff").hidden = !letter.from;

  const photos = (letter.photos || []).filter(isSafeImage);
  const box = $("photos");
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

  const song = letter.song && youtubeId(`https://youtu.be/${letter.song}`);
  $("song").hidden = !song;
  if (song) {
    const frame = $("song-frame");
    // Ask the player to report its state, so the music bar shows play/pause truthfully.
    frame.addEventListener("load", () => frame.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "sombot" }), YT_ORIGIN), { once: true });
    frame.src = embedUrl(song, location.origin);
  }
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

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : ms));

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
    duration: reducedMotion ? 1 : 750,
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
  const letter = await openLetter(sealed, answer);
  btn.disabled = false;
  env.classList.remove("checking");
  hint.textContent = hintText;
  if (!letter) {
    env.classList.remove("shake");
    void env.offsetWidth; // restart the animation on every wrong try
    env.classList.add("shake");
    $("unlock-error").textContent = "That's not it. Try again.";
    $("answer").select();
    return;
  }
  $("answer").value = "";
  $("answer").blur();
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
  $("music").addEventListener("click", () => setMusic($("music").getAttribute("aria-pressed") !== "true"));
  // The YouTube player reports its state: 1 playing, 3 buffering, anything else stopped.
  addEventListener("message", (e) => {
    if (e.origin !== YT_ORIGIN || !songId) return;
    let data;
    try { data = JSON.parse(e.data); } catch { return; }
    const state = data?.info?.playerState;
    if (typeof state === "number") showPlaying(state === 1 || state === 3);
  });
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
  $("unlock").hidden = false;
  $("unlock").addEventListener("submit", (e) => onUnlock(e, sealed));
  setState("sealed");
}

main();
