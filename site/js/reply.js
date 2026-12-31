// Writing back: one reply per letter, sealed with the same answer. When the letter carries a key
// for the replies repo, the reply (with photos) is uploaded there and the link stays short.
// Otherwise, or if that key has stopped working, the words travel inside the link itself.
// The words are never stored while she writes. Once sent, this browser keeps only the sealed link.

import { youtubeId } from "./util.js";
import { MAX_PHOTOS, shrink, drawThumbs } from "./photos.js";
import { fetchReply, putReply, usable } from "./replystore.js";
import { sealReply, openReply, sealedLength, MAX_LINK } from "./replylink.js";

const $ = (id) => document.getElementById(id);
const store = (id) => `sombot-reply-${id}`;

const recall = (id) => { try { return localStorage.getItem(store(id)); } catch { return null; } };
const remember = (id, code) => { try { localStorage.setItem(store(id), code); } catch {} };

// letter: the one just read. answer: what opened it. showThread(reply): puts a card under the letter.
export async function offerReply({ id, letter, answer, showThread }) {
  let upload = usable(letter.reply); // false: words only, inside the link
  let photos = [];
  const page = new URL(`./?l=${id}`, location.href).href;
  const linkFor = (code) => (upload ? `${page}&reply=1` : `${page}#r=${code}`);
  let code = null, sent = false; // code: the sealed form of exactly what is in the fields now

  const draft = () => ({
    v: 1,
    to: letter.from || "",
    from: $("reply-from").value.trim(),
    text: $("reply-text").value.trim(),
    photos,
    song: youtubeId($("reply-song").value),
    writtenAt: new Date().toISOString(),
  });

  function finish(reply) {
    sent = true;
    $("reply-form").hidden = $("write-back").hidden = true;
    $("reply-sent").hidden = false;
    $("reply-link").value = linkFor(code);
    showThread(reply);
  }

  // Hands the link over. "blocked" = the browser wants a fresh tap, "cancelled" = she closed the menu.
  async function handOver(how) {
    const url = linkFor(code);
    try {
      if (how === "share") await navigator.share({ url });
      else await navigator.clipboard.writeText(url);
      return "ok";
    } catch (err) {
      return err.name === "AbortError" ? "cancelled" : "blocked";
    }
  }

  async function send(how) {
    const reply = draft();
    $("reply-error").textContent = "";
    if (!reply.text && !photos.length) {
      $("reply-error").textContent = "Write something first.";
      $("reply-text").focus();
      return;
    }
    if ($("reply-song").value.trim() && !reply.song) {
      $("reply-error").textContent = "That doesn't look like a YouTube link. Paste the link from YouTube's Share button.";
      $("reply-song").focus();
      return;
    }
    const buttons = [$("reply-send"), $("reply-copy"), $("reply-photo-input")];
    const fields = [$("reply-text"), $("reply-from"), $("reply-song")];
    buttons.forEach((b) => (b.disabled = true));
    fields.forEach((f) => (f.readOnly = true)); // what is sealed is what she sees
    $("reply-photos").classList.add("busy");
    try {
      if (upload && await uploadReply(reply, how)) return;
      if (upload || (reply.photos.length && !photos.length)) return; // not sent; the page says why
      const retry = code !== null;
      if (!retry) {
        $("reply-status").textContent = "Sealing…";
        const sealed = await sealReply(reply, id, answer);
        $("reply-status").textContent = "";
        if (linkFor(sealed).length > MAX_LINK) {
          $("reply-error").textContent = "That's too long to travel in one link. Shorten it a little.";
          return;
        }
        code = sealed;
      }
      const result = await handOver(how);
      if (result === "cancelled") {
        $("reply-status").textContent = "Not sent yet.";
      } else if (result === "blocked" && !retry) {
        $("reply-status").textContent = "Sealed. Tap once more to send it.";
      } else {
        remember(id, code);
        $("reply-status").textContent = "";
        finish(reply);
        $("sent-note").textContent = result === "blocked" ? "Copy the link below and send it."
          : how === "share" ? "Your letter is on its way. If it didn't go through, send the same link again."
          : "Link copied. Paste it in your chat to send it.";
      }
    } finally {
      $("reply-photos").classList.remove("busy");
      buttons.forEach((b) => (b.disabled = false));
      fields.forEach((f) => (f.readOnly = false));
    }
  }

  // True when the reply is up. Otherwise the reason shows, and nothing she wrote is lost.
  async function uploadReply(reply, how) {
    $("reply-status").textContent = "Sending…";
    let result;
    try {
      code = await sealReply(reply, id, answer);
      result = await putReply(letter.reply, id, code);
      if (result === "exists") { // an earlier try got through after all, or it was answered elsewhere
        const there = await fetchReply(letter.reply, id);
        const earlier = there && await openReply(there, id, answer);
        if (earlier) {
          finish(earlier);
          $("sent-note").textContent = "This letter already has a reply. Here it is.";
          return true;
        }
        result = "refused";
      }
    } catch {
      $("reply-status").textContent = "";
      $("reply-error").textContent = "It couldn't be sent just now. Your letter is still here: check the connection and try again.";
      return false;
    }
    $("reply-status").textContent = "";
    if (result === "refused") {
      upload = false;
      code = null;
      $("reply-photos").hidden = true;
      if (photos.length) {
        photos = [];
        $("reply-error").textContent = "Photos can't be sent with this letter any more. Tap again to send your words, and send the photos in your chat.";
      }
      return false;
    }
    finish(reply);
    const handed = await handOver(how); // often needs a fresh tap: uploading takes a moment
    $("sent-note").textContent = handed !== "ok" ? "Your letter is sealed. Now send the link."
      : how === "share" ? "Your letter is on its way. If it didn't go through, send the same link again."
      : "Link copied. Paste it in your chat to send it.";
    return true;
  }

  function showPhotos() {
    drawThumbs($("reply-thumbs"), photos, (i) => { photos = photos.filter((_, n) => n !== i); showPhotos(); });
    $("reply-add").hidden = photos.length >= MAX_PHOTOS;
  }

  async function addPhotos(files) {
    const room = MAX_PHOTOS - photos.length;
    $("reply-error").textContent = files.length > room ? `A letter holds up to ${MAX_PHOTOS} photos.` : "";
    const buttons = [$("reply-send"), $("reply-copy"), $("reply-photo-input")];
    buttons.forEach((b) => (b.disabled = true)); // a letter sealed now would miss some
    const todo = files.slice(0, room);
    for (const [i, file] of todo.entries()) {
      $("reply-status").textContent = `Adding photo ${i + 1} of ${todo.length}…`;
      try {
        photos = [...photos, await shrink(file)];
        showPhotos();
      } catch {
        $("reply-error").textContent = `"${file.name}" couldn't be read as a photo. Try a JPEG or PNG.`;
      }
    }
    $("reply-status").textContent = "";
    buttons.forEach((b) => (b.disabled = false));
  }

  let turn = 0;
  async function onInput() {
    code = null;
    $("reply-status").textContent = "";
    if (upload) return; // no length limit
    const mine = ++turn;
    const used = (linkFor("").length + await sealedLength(draft())) / MAX_LINK;
    if (mine !== turn) return;
    $("reply-room").textContent = used > 1 ? "Too long for one link. Shorten it a little."
      : used > 0.6 ? `${Math.floor((1 - used) * 100)}% of the space left.` : "";
  }

  const canShare = typeof navigator.share === "function";
  $("reply-send").hidden = $("sent-share").hidden = !canShare;
  $("reply-copy").textContent = canShare ? "Copy link instead" : "Seal & copy link";
  $("reply-dear").textContent = letter.from ? `Dear ${letter.from},` : "Dear you,";
  $("reply-from").value = letter.to || "";

  $("write-back").addEventListener("click", () => {
    $("write-back").hidden = true;
    $("reply-form").hidden = false;
    $("reply-form").scrollIntoView({ block: "start" });
    $("reply-text").focus({ preventScroll: true });
  });
  $("reply-photos").hidden = !upload;
  $("reply-photo-input").addEventListener("change", (e) => { addPhotos([...e.target.files]); e.target.value = ""; });
  $("reply-form").addEventListener("input", onInput);
  // There is only one reply: Enter in a one-line field closes the keyboard, it never sends.
  for (const field of [$("reply-from"), $("reply-song")]) {
    field.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); field.blur(); } });
  }
  $("reply-form").addEventListener("submit", (e) => { e.preventDefault(); send(canShare ? "share" : "copy"); });
  $("reply-copy").addEventListener("click", () => send("copy"));
  $("sent-share").addEventListener("click", () => handOver("share"));
  $("sent-copy").addEventListener("click", async () => {
    const ok = (await handOver("copy")) === "ok";
    if (!ok) $("reply-link").select();
    $("sent-note").textContent = ok ? "Link copied. Paste it in your chat to send it." : "Copy the link below and send it.";
  });
  addEventListener("beforeunload", (e) => { if (!sent && ($("reply-text").value.trim() || photos.length)) e.preventDefault(); });

  // Already answered, from this phone or another one?
  const there = upload && await fetchReply(letter.reply, id, 6000).catch(() => null);
  const uploadedReply = there && await openReply(there, id, answer);
  if (uploadedReply) {
    finish(uploadedReply);
    $("sent-note").textContent = "This letter has been answered. If the reply never arrived, send the link again.";
  }
  const before = !uploadedReply && recall(id);
  const earlier = before && await openReply(before, id, answer);
  if (earlier) {
    upload = false; // it went out as words in a link
    code = before;
    finish(earlier);
    $("sent-note").textContent = "You wrote back. If it never arrived, send the same link again.";
  }
  $("reply").hidden = false;
}
