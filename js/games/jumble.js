/* Jumbled Sentence: tap the words into order, then Check. 2 sentences. */
import { $, $$, pick, shuffle, later } from "../core/utils.js";
import { L1, L2, QUESTION_2, ask1, want } from "../core/content.js";
import { speak } from "../core/speech.js";
import { FX, SFX } from "../core/effects.js";
import { listenButton, wireSpeech, roundDots, message } from "../ui/components.js";

export default function jumble(box, station, done) {
  const sentences = station.opts.pool === "L2" ? [QUESTION_2, want(pick(L2, 1)[0])] : pick(L1, 2).map(ask1);
  let r = 0;

  const round = () => {
    const sentence = sentences[r];
    const words = sentence.split(" ");
    let tray;
    do { tray = shuffle(words.map((w, i) => ({ w, i }))); } while (tray.every((o, k) => o.i === k));
    let line = [];

    const draw = () => {
      box.innerHTML = `${roundDots(sentences.length, r)}${listenButton(sentence)}
        <div class="answer">${line.map((o, k) => `<button class="word-tile" data-k="${k}">${o.w}</button>`).join("") || '<span class="zh" style="align-self:center">Tap the words. 點單字。</span>'}</div>
        <div class="tray">${tray.map((o, k) => `<button class="word-tile" data-t="${k}">${o.w}</button>`).join("")}</div>
        <div class="row-btns"><button class="btn teal" id="check" ${tray.length ? "disabled" : ""}>✓ Check</button></div><div class="msg"></div>`;
      wireSpeech(box);
      $$("[data-t]", box).forEach((b) => (b.onclick = () => { SFX.flip(); line.push(tray.splice(b.dataset.t, 1)[0]); draw(); }));
      $$("[data-k]", box).forEach((b) => (b.onclick = () => { tray.push(line.splice(b.dataset.k, 1)[0]); draw(); }));
      const check = $("#check", box);
      check.onclick = () => {
        const tiles = $$(".answer .word-tile", box);
        if (line.every((o, k) => o.w === words[k])) {
          tiles.forEach((t) => t.classList.add("ok"));
          SFX.ok(); FX.at($(".answer", box), 60); speak(sentence); message(box, "Perfect! 完美！", "good");
          check.disabled = true;
          return later(1600, () => (++r < sentences.length ? round() : done()));
        }
        SFX.no();
        let keep = 0;
        while (keep < line.length && line[keep].w === words[keep]) keep++;
        tiles.forEach((t, k) => t.classList.add(k < keep ? "ok" : "bad"));
        message(box, "Almost! The pink words go back. 粉紅色的字回去。");
        later(900, () => { tray.push(...line.splice(keep)); draw(); });
      };
    };
    draw();
  };
  round();
}
