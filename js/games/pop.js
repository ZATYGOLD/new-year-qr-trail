/* Firework Pop: hear a phrase, pop the firework that shows it. 3 rounds. */
import { $, $$, pick, shuffle, later } from "../core/utils.js";
import { poolOf, want } from "../core/content.js";
import { speak } from "../core/speech.js";
import { FX, SFX } from "../core/effects.js";
import { listenButton, wireSpeech, roundDots, message } from "../ui/components.js";

export default function pop(box, station, done, tapped) {
  const pool = poolOf(station);
  const label = station.opts.pool === "L2" ? want : (o) => o.word;
  const targets = pick(pool, 3);
  let r = 0;

  const round = (autoSpeak) => {
    const target = targets[r];
    const options = shuffle([target, ...pick(pool, 2, [target])]);
    box.innerHTML = `${roundDots(targets.length, r)}${listenButton(label(target), "Listen! 聽！")}
      <div class="launch">${options.map((o, i) => `<button class="rocket" style="animation-delay:${i * 0.15}s" data-i="${i}"><span class="label">${label(o)}</span><span class="body"></span></button>`).join("")}</div>
      <div class="msg"></div>`;
    wireSpeech(box);
    if (autoSpeak) speak(label(target), $(".listen-big .spk", box));
    $$(".rocket", box).forEach((b) => (b.onclick = () => {
      if (options[b.dataset.i] !== target) {
        SFX.no(); b.classList.add("wrong"); message(box, "Not that one! 不是這個！");
        return later(450, () => b.classList.remove("wrong"));
      }
      FX.at($(".label", b), 90); SFX.pop(); b.classList.add("popped");
      speak(label(target)); message(box, "Pop! Great! 太棒了！", "good");
      later(1100, () => (++r < targets.length ? round() : done()));
    }));
  };
  round(tapped);
}
