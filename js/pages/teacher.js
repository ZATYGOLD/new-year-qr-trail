/* Teacher mode (#teacher, or 5 taps on the title): stations, voice, speed, microphone check, answer key. */
import { DATA } from "../data.js";
import { $, $$, esc, later } from "../core/utils.js";
import { getMe, clearMe, setTeacher } from "../core/store.js";
import { NOVELTY, quality, loadVoices, currentVoice, useVoice, getRate, setRate, speak } from "../core/speech.js";
import { hearOnce, saidIt, canListen } from "../core/listen.js";
import { MIC } from "../ui/components.js";
import { render } from "../router.js";

const SAMPLE = "Do you watch fireworks on New Year's Eve? Yes, I do! I want to make friends.";
const SPEEDS = [["Slow", 0.7], ["Normal", 0.85], ["Fast", 1]];

function voiceRow(v, i, cur) {
  const on = cur && v.voiceURI === cur.voiceURI;
  const tag = quality(v) ? `<span class="tag">${quality(v) === 2 ? "Premium" : "Enhanced"}</span>` : "";
  return `<div class="voice ${on ? "on" : ""}"><div><b>${esc(v.name)}</b>${tag}<br><small>${esc(v.lang)}</small></div>
    <button class="mini" data-play="${i}">▶ Play</button><button class="mini ${on ? "on" : ""}" data-use="${i}">${on ? "✓ In use" : "Use"}</button></div>`;
}

export function teacher(app) {
  const me = getMe();
  const voices = loadVoices();
  const cur = currentVoice();
  const rows = (list) => list.map((v) => voiceRow(v, voices.indexOf(v), cur)).join("");
  const main = voices.filter((v) => !NOVELTY.test(v.name));
  const odd = voices.filter((v) => NOVELTY.test(v.name));
  app.innerHTML = `
    <section class="panel"><h2 style="margin-bottom:12px">Teacher test page</h2>
      <div class="menu">${DATA.stations.map((s) => `<a href="#s${s.n}">Station ${s.n}<span class="zh">${DATA.games[s.game].en}</span></a>`).join("")}</div></section>
    <section class="panel"><h2>Voice</h2><p style="margin:6px 0 12px">Now: <b>${cur ? `${esc(cur.name)} (${esc(cur.lang)})` : "none found yet — tap Refresh"}</b>.
      Tap ▶ to hear each one. “Use” keeps it on this iPad; tell Claude its name and every iPad will use it.</p>
      <div class="row-btns" style="justify-content:flex-start;margin:0 0 12px">Speed:
        ${SPEEDS.map(([n, v]) => `<button class="mini ${getRate() === v ? "on" : ""}" data-rate="${v}">${n}</button>`).join("")}
        <button class="mini" id="refresh">↻ Refresh</button></div>
      <div class="voices">${rows(main) || "<p>No English voices yet. Tap Refresh.</p>"}</div>
      ${odd.length ? `<details style="margin-top:10px"><summary>Fun voices (${odd.length})</summary><div class="voices" style="margin-top:8px">${rows(odd)}</div></details>` : ""}
      <p class="zh" style="margin:12px 0 0">Better voices: iPad Settings → Accessibility → Spoken Content → Voices → English → download Ava or Zoe (Premium).</p></section>
    <section class="panel"><h2>Microphone check</h2><p style="margin:6px 0 12px">For Say It (station 5). Say “watch fireworks”.</p>
      <button class="mic" id="mic" style="width:110px;height:110px">${MIC}</button>
      <div class="heard" id="heard">${canListen ? "" : "This browser can't listen. Station 5 will ask for the teacher."}</div></section>
    <section class="panel"><h2>Student</h2><p style="margin:6px 0 12px">${me ? `No. ${me.n} · ${me.got.length} / 9 letters` : "No number yet"}</p>
      <button class="mini" id="reset">Clear the number and letters on this iPad</button></section>
    <section class="panel"><h2 style="margin-bottom:10px">Secret words</h2><div class="keys">${DATA.shown.map((w, i) => `<div><b>${i + 1}</b>${w}</div>`).join("")}</div></section>
    <section class="panel"><button class="mini" id="leave">Leave teacher mode</button></section>`;

  $$("[data-play]", app).forEach((b) => (b.onclick = () => speak(SAMPLE, null, voices[b.dataset.play])));
  $$("[data-use]", app).forEach((b) => (b.onclick = () => { useVoice(voices[b.dataset.use]); speak(SAMPLE); teacher(app); }));
  $$("[data-rate]", app).forEach((b) => (b.onclick = () => { setRate(Number(b.dataset.rate)); speak(SAMPLE); teacher(app); }));
  $("#refresh", app).onclick = () => { loadVoices(); later(300, () => teacher(app)); };
  $("#mic", app).onclick = async (e) => {
    const mic = e.currentTarget, out = $("#heard", app);
    mic.classList.add("on"); out.textContent = "Listening…";
    const res = await hearOnce();
    mic.classList.remove("on");
    out.textContent = res.heard ? `Heard: “${res.heard[0]}” → ${saidIt("watch fireworks", res.heard) ? "✓ pass" : "✗ no pass"}` : `Problem: ${res.error}`;
  };
  $("#reset", app).onclick = () => { clearMe(); teacher(app); };
  $("#leave", app).onclick = () => { setTeacher(false); history.replaceState(null, "", location.pathname); render(); };
}
