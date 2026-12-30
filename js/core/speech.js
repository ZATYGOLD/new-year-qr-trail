/* Text to speech. Only ever started from a tap; the teacher picks the voice and speed. */
import { DATA } from "../data.js";
import { $$ } from "./utils.js";
import { store } from "./store.js";

export const NOVELTY = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Junior|Organ|Pipe|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Kathy|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley|Princess|Bruce|Agnes|Vicki|Victoria/;
const GOOD = /Ava|Zoe|Evan|Nathan|Joelle|Noelle|Allison|Susan|Tom|Samantha|Aaron|Nicky|Google US English|Microsoft (Aria|Jenny|Guy)/;
const supported = "speechSynthesis" in window;

let voices = [];
let current = null;
let picked = store.get("nyVoice");
let rate = store.get("nyRate") || 0.85;

export const quality = (v) => (/premium/i.test(v.voiceURI + v.name) ? 2 : /enhanced/i.test(v.voiceURI + v.name) ? 1 : 0);

function score(v) {
  const pref = DATA.voicePrefer.findIndex((n) => v.name === n || v.voiceURI === n);
  return (pref >= 0 ? 1000 - pref : 0) + quality(v) * 100 + (GOOD.test(v.name) ? 20 : 0)
    + (/^en[-_]US/i.test(v.lang) ? 10 : 0) - (NOVELTY.test(v.name) ? 500 : 0);
}

export function loadVoices() {
  if (!supported) return voices;
  voices = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang)).sort((a, b) => score(b) - score(a));
  return voices;
}
if (supported) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

export function currentVoice() {
  if (!voices.length) loadVoices();
  return (picked && voices.find((v) => v.voiceURI === picked)) || voices[0] || null;
}
export const useVoice = (v) => { picked = v.voiceURI; store.set("nyVoice", picked); };
export const getRate = () => rate;
export const setRate = (r) => { rate = r; store.set("nyRate", r); };

const speakable = (t) => t.replace(/([.!?])?\s*\/\s*/g, (m, p) => (p ? p + " " : ". ")).replace(/_{2,}/g, " ").replace(/\s+/g, " ").trim();

export function speak(text, indicator, voice) {
  if (!supported) return;
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(speakable(text));
  const v = voice || currentVoice();
  if (v) { u.voice = v; u.lang = v.lang.replace("_", "-"); } else u.lang = "en-US";
  u.rate = rate;
  current = u;
  $$(".speaking").forEach((b) => b.classList.remove("speaking"));
  if (indicator) indicator.classList.add("speaking");
  u.onend = u.onerror = () => { if (indicator) indicator.classList.remove("speaking"); if (current === u) current = null; };
  speechSynthesis.speak(u);
  if (speechSynthesis.paused) speechSynthesis.resume();
}

export const stopSpeaking = () => supported && speechSynthesis.cancel();
