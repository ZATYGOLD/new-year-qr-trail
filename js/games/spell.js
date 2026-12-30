/* Spell It: tap the bubbles with the missing letters. 2 words. */
import { $, $$, pick, shuffle, later } from "../core/utils.js";
import { DATA } from "../data.js";
import { pic } from "../core/content.js";
import { speak } from "../core/speech.js";
import { FX, SFX } from "../core/effects.js";
import { listenButton, wireSpeech, roundDots, message, shakeWrong } from "../ui/components.js";

const DECOYS = "abcdefghijklmnoprstuwy".split("");

export default function spell(box, station, done) {
  const items = pick(DATA.spellItems, 2);
  let r = 0;

  const round = () => {
    const item = items[r], word = item.word, chars = word.split("");
    const letters = chars.map((_, i) => i).filter((i) => /[a-z]/i.test(chars[i]));
    const missing = pick(letters, Math.max(1, Math.min(3, word.length - 1))).sort((a, b) => a - b);
    const keys = shuffle([...missing.map((i) => word[i]), ...pick(DECOYS, 3, chars)]);
    let k = 0;
    box.innerHTML = `${roundDots(items.length, r)}<div class="pic-big">${pic(item)}</div>${listenButton(word)}
      <div class="letters">${chars.map((ch, i) => `<span class="${missing.includes(i) ? "blank" : ""} ${i === missing[0] ? "next" : ""}" data-i="${i}">${ch}</span>`).join("")}</div>
      <div class="bubbles">${keys.map((ch, i) => `<button class="bubble" data-i="${i}">${ch}</button>`).join("")}</div><div class="msg"></div>`;
    wireSpeech(box);
    const slot = (i) => $(`.letters span[data-i="${i}"]`, box);
    $$(".bubble", box).forEach((b) => (b.onclick = () => {
      if (keys[b.dataset.i] !== word[missing[k]]) return shakeWrong(b, box);
      SFX.flip(); FX.at(b, 25);
      slot(missing[k]).classList.remove("blank", "next");
      slot(missing[k]).classList.add("fill");
      b.classList.add("gone");
      if (++k < missing.length) return slot(missing[k]).classList.add("next");
      SFX.ok(); speak(word); message(box, `${word}!`, "good");
      later(1300, () => (++r < items.length ? round() : done()));
    }));
  };
  round();
}
