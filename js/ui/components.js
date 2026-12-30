/* Small pieces of markup shared by the games and pages. */
import { $, $$, esc, later } from "../core/utils.js";
import { speak } from "../core/speech.js";
import { SFX } from "../core/effects.js";

export const SPEAKER = '<svg class="say-ico" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg><span class="wave"><i></i><i></i><i></i></span>';
export const MIC = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-2.6a8 8 0 0 0 7-7.9h-2z"/></svg>';

export const speakerButton = (text, style = "") =>
  `<button class="spk" data-say="${esc(text)}" aria-label="Listen" style="${style}">${SPEAKER}</button>`;
export const listenButton = (text, label = "Listen 聽", cls = "btn pink listen-big") =>
  `<button class="${cls}" data-say="${esc(text)}"><span class="spk" style="width:40px;height:40px;box-shadow:none;background:none">${SPEAKER}</span>${label}</button>`;
export const wireSpeech = (root) =>
  $$("[data-say]", root).forEach((b) => (b.onclick = () => speak(b.dataset.say, b.querySelector(".spk") || b)));

export const roundDots = (total, done) =>
  `<div class="dots">${Array.from({ length: total }, (_, i) => `<i class="${i < done ? "done" : i === done ? "now" : ""}"></i>`).join("")}</div>`;

export function message(box, text, kind = "bad") {
  const m = $(".msg", box);
  if (m) { m.className = `msg ${kind}`; m.textContent = text; }
}

export function shakeWrong(el, box, text = "Try again! 再試一次！") {
  SFX.no();
  el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad");
  message(box, text);
  later(500, () => el.classList.remove("bad"));
}

export function overlay(html) {
  const ov = document.createElement("div");
  ov.className = "overlay";
  ov.innerHTML = `<div class="panel prize">${html}</div>`;
  document.body.appendChild(ov);
  return ov;
}
export const closeOverlays = () => $$(".overlay").forEach((o) => o.remove());

/* Five quick taps on el opens teacher mode, so a teacher can test without the QR codes. */
export function teacherDoor(el) {
  let taps = [];
  el.addEventListener("click", () => {
    const now = Date.now();
    taps = [...taps.filter((t) => now - t < 3000), now];
    if (taps.length >= 5) location.hash = "#teacher";
  });
}
