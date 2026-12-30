/* Picture Match: flip two cards to find a picture and its words. 4 pairs. */
import { $$, pick, shuffle, later } from "../core/utils.js";
import { poolOf, pic } from "../core/content.js";
import { speak } from "../core/speech.js";
import { FX, SFX } from "../core/effects.js";
import { message } from "../ui/components.js";

export default function match(box, station, done) {
  const items = pick(poolOf(station), 4);
  const cards = shuffle(items.flatMap((it, k) => [{ k, html: `<span class="pic">${pic(it)}</span>` }, { k, html: it.word }]));
  let open = [];
  let found = 0;
  let busy = false;

  box.innerHTML = `<div class="cards">${cards.map((c, i) => `<button class="card" data-i="${i}" aria-label="Card"><span class="in"><span class="face back"></span><span class="face front">${c.html}</span></span></button>`).join("")}</div><div class="msg"></div>`;
  $$(".card", box).forEach((b) => (b.onclick = () => {
    if (busy || b.classList.contains("open")) return;
    SFX.flip(); b.classList.add("open"); open.push(b);
    if (open.length < 2) return;
    const [x, y] = open;
    open = [];
    const k = cards[x.dataset.i].k;
    if (k === cards[y.dataset.i].k) {
      later(350, () => { x.classList.add("done"); y.classList.add("done"); SFX.ok(); FX.at(y, 40); });
      speak(items[k].word); message(box, `${items[k].word}!`, "good");
      if (++found === items.length) later(1300, done);
    } else {
      busy = true;
      later(1000, () => { x.classList.remove("open"); y.classList.remove("open"); busy = false; });
    }
  }));
}
