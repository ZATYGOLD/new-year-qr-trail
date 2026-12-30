/* Quick Yes/No: do the picture and the words match? 10 seconds a round, 4 rounds. */
import { $, $$, pick, shuffle, later } from "../core/utils.js";
import { ALL, pic } from "../core/content.js";
import { FX, SFX } from "../core/effects.js";
import { speakerButton, wireSpeech, roundDots, message, shakeWrong } from "../ui/components.js";

const SECONDS = 10;

export default function yesno(box, station, done) {
  const rounds = shuffle([true, true, false, false]).map((same) => {
    const p = pick(ALL, 1)[0];
    return { p, w: same ? p : pick(ALL, 1, [p])[0], same };
  });
  let r = 0;
  let timer = null;

  const round = () => {
    const q = rounds[r];
    box.innerHTML = `${roundDots(rounds.length, r)}<div class="timer"><i></i></div><div class="pic-big">${pic(q.p)}</div>
      <div class="sentence">${q.w.word} ${speakerButton(q.w.word, "display:inline-grid;vertical-align:middle;width:50px;height:50px;margin-left:8px")}</div>
      <div class="yn"><button class="btn teal" data-a="1">✓ Yes</button><button class="btn pink" data-a="0">✗ No</button></div><div class="msg"></div>`;
    wireSpeech(box);
    const bar = $(".timer i", box);
    bar.style.animation = `grow ${SECONDS}s linear forwards`;
    clearTimeout(timer);
    timer = later(SECONDS * 1000, () => {
      if (!box.isConnected) return;
      SFX.no(); message(box, "Too slow! Again! 太慢了！再一次！"); later(900, round);
    });
    $$(".yn .btn", box).forEach((b) => (b.onclick = () => {
      if ((b.dataset.a === "1") !== q.same) return shakeWrong(b, box);
      clearTimeout(timer); bar.style.animationPlayState = "paused";
      SFX.ok(); FX.at(b, 40); message(box, q.same ? "Yes! 對！" : "Right! It's not the same. 對，不一樣！", "good");
      later(800, () => (++r < rounds.length ? round() : done()));
    }));
  };
  round();
}
