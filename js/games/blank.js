/* Fill the Gap: tap the missing word. 3 sentences. */
import { $, $$, pick, shuffle, later } from "../core/utils.js";
import { GAP_ITEMS, GAP_WORDS, pic } from "../core/content.js";
import { speak } from "../core/speech.js";
import { FX, SFX } from "../core/effects.js";
import { roundDots, message, shakeWrong } from "../ui/components.js";

export default function blank(box, station, done) {
  const items = pick(GAP_ITEMS, 3);
  let r = 0;

  const round = () => {
    const it = items[r];
    const choices = shuffle([it.gap, ...pick(GAP_WORDS, 2, [it.gap])]);
    box.innerHTML = `${roundDots(items.length, r)}<div class="pic-big">${pic(it.o)}</div>
      <div class="sentence">${it.before} <span class="gap">&nbsp;</span> ${it.after}</div>
      <div class="grid" style="--cols:3">${choices.map((c) => `<button class="tile" data-c="${c}">${c}</button>`).join("")}</div><div class="msg"></div>`;
    $$(".tile", box).forEach((b) => (b.onclick = () => {
      if (b.dataset.c !== it.gap) return shakeWrong(b, box);
      b.classList.add("ok"); SFX.ok(); FX.at(b, 40);
      const gap = $(".gap", box);
      gap.textContent = it.gap; gap.classList.add("fill");
      speak(`${it.before} ${it.gap} ${it.after}`); message(box, "Yes! 對！", "good");
      later(1500, () => (++r < items.length ? round() : done()));
    }));
  };
  round();
}
