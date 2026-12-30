/* Say It: the iPad listens. After 3 misses, or with no microphone, a teacher holds the button to pass. */
import { $, pick, later } from "../core/utils.js";
import { poolOf, ask1, want, pic } from "../core/content.js";
import { hearOnce, saidIt, canListen, isBlocked } from "../core/listen.js";
import { FX, SFX } from "../core/effects.js";
import { MIC, listenButton, wireSpeech, roundDots, message, shakeWrong } from "../ui/components.js";

const MAX_TRIES = 3;
const HOLD_MS = 2000;

export default function say(box, station, done) {
  const item = pick(poolOf(station), 1)[0];
  const lines = [item.word, station.opts.pool === "L2" ? want(item) : ask1(item)];
  let r = 0;
  let tries = 0;
  const next = () => { tries = 0; ++r < lines.length ? round() : done(); };

  const teacherPass = () => {
    const help = $("#help", box);
    if (!help || help.innerHTML) return;
    help.innerHTML = `<div style="text-align:center;width:100%"><div style="font-weight:700;font-size:1.2rem">Say it to your teacher. 唸給老師聽。</div>
      <button class="btn ghost hold" style="margin-top:10px"><i></i>Teacher: hold 2 s</button></div>`;
    const btn = $(".hold", help), bar = $("i", btn);
    let t = null;
    btn.addEventListener("pointerdown", () => {
      bar.style.transition = `width ${HOLD_MS}ms linear`; bar.style.width = "100%";
      t = later(HOLD_MS, () => { SFX.ok(); next(); });
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((e) => btn.addEventListener(e, () => {
      clearTimeout(t); bar.style.transition = "none"; bar.style.width = "0";
    }));
  };

  const round = () => {
    const text = lines[r];
    box.innerHTML = `${roundDots(lines.length, r)}<div class="pic-big">${pic(item)}</div><div class="sentence">${text}</div>
      ${listenButton(text, "Listen first 先聽")}
      <button class="mic" aria-label="Say it">${MIC}</button><div class="mic-label">Tap and say it! 按下去說！</div>
      <div class="heard"></div><div class="msg"></div><div class="row-btns" id="help"></div>`;
    wireSpeech(box);
    if (!canListen || tries >= MAX_TRIES) teacherPass();
    const mic = $(".mic", box), label = $(".mic-label", box);
    mic.onclick = async () => {
      if (mic.classList.contains("on")) return;
      mic.classList.add("on"); label.textContent = "Listening… 我在聽…"; message(box, "", "good");
      const res = await hearOnce();
      if (!box.isConnected) return;
      mic.classList.remove("on"); label.textContent = "Tap and say it! 按下去說！";
      if (res.heard) $(".heard", box).textContent = `I heard: “${res.heard[0]}”`;
      if (res.heard && saidIt(text, res.heard)) {
        SFX.ok(); FX.at(mic, 80); message(box, "Great speaking! 說得好！", "good");
        return later(1300, next);
      }
      tries++;
      if (isBlocked(res.error)) { message(box, "The iPad can't listen. 平板沒辦法聽。"); return teacherPass(); }
      shakeWrong(mic, box, res.error ? "I didn't hear you. Say it again! 再說一次！" : "Try again! Listen first. 再試一次！");
      if (tries >= MAX_TRIES) teacherPass();
    };
  };
  round();
}
