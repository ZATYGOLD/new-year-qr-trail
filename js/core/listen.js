/* Speech recognition for Say It: listen once, then check the words leniently. */
import { stopSpeaking } from "./speech.js";

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = Boolean(Recognition);
const BLOCKED = new Set(["not-allowed", "service-not-allowed", "unsupported"]);
export const isBlocked = (error) => BLOCKED.has(error);

export function hearOnce(timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (!Recognition) return resolve({ error: "unsupported" });
    stopSpeaking();
    const r = new Recognition();
    Object.assign(r, { lang: "en-US", interimResults: false, maxAlternatives: 5, continuous: false });
    let done = false;
    let heard = [];
    const finish = (out) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { r.abort(); } catch (e) {}
      resolve(out);
    };
    const settle = () => finish(heard.length ? { heard } : { error: "no-speech" });
    const timer = setTimeout(settle, timeoutMs);
    r.onresult = (e) => { heard = [...e.results[0]].map((a) => a.transcript); finish({ heard }); };
    r.onerror = (e) => finish({ error: e.error || "error" });
    r.onend = settle;
    try { r.start(); } catch (e) { finish({ error: "start" }); }
  });
}

const norm = (t) => t.toLowerCase().replace(/[’']/g, "").replace(/\bt\.?\s?v\b/g, "tv").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["do", "you", "on", "i", "to", "a", "the", "my", "is", "your"]);

export function saidIt(target, heard) {
  const t = norm(target);
  const words = t.split(" ");
  const keys = words.filter((w) => !STOP.has(w));
  return heard.some((h) => {
    const n = norm(h);
    const joined = n.replace(/ /g, "");
    if (joined.includes(t.replace(/ /g, ""))) return true;
    const got = new Set(n.split(" "));
    const keyHit = keys.every((k) => got.has(k) || joined.includes(k) || (k.endsWith("s") && got.has(k.slice(0, -1))));
    return keyHit && words.filter((w) => got.has(w)).length / words.length >= 0.6;
  });
}
