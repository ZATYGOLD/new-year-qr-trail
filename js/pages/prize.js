/* The letter won at a station, and the whole word after all nine. */
import { DATA } from "../data.js";
import { $, $$, esc, later } from "../core/utils.js";
import { getMe, saveMe } from "../core/store.js";
import { wordOf } from "../core/content.js";
import { FX, SFX } from "../core/effects.js";
import { SPEAKER, overlay, wireSpeech } from "../ui/components.js";
import { render } from "../router.js";
import { station } from "./station.js";

export function win(app, s) {
  const me = getMe();
  if (!me) return render();
  if (!me.got.includes(s.n)) { me.got.push(s.n); saveMe(me); }
  const letter = wordOf(me)[s.n - 1];
  const all = me.got.length === DATA.stations.length;
  const ov = overlay(`<div class="got">You win! 你贏了！</div>
    <div class="flip"><div class="in"><div class="face q">?</div><div class="face l">${letter}</div></div></div>
    <div class="write">Write <b>${letter}</b> in box ${s.n}.</div><div class="zh">在學習單第 ${s.n} 格寫下 ${letter}。</div>
    <button class="btn wide" id="ok">${all ? "★ See my word! 看我的單字！" : "OK! 好！"}</button>`);
  SFX.win();
  later(500, () => FX.at($(".flip", ov), 120));
  later(900, () => FX.show(3));
  $("#ok", ov).onclick = () => {
    ov.remove();
    if (all) return finale(me);
    station(app, s);
    const slot = $$(".slot", app)[s.n - 1];
    slot.classList.add("new");
    FX.at(slot, 40);
  };
}

export function finale(me) {
  const shown = DATA.shown[me.n - 1];
  const letters = [...shown].map((ch, i) =>
    `<span class="${ch === " " ? "sp" : ""}" style="animation-delay:${0.3 + i * 0.12}s">${ch === " " ? "" : ch}</span>`).join("");
  const ov = overlay(`<span class="pic-big" style="width:110px">${DATA.pics.trophy}</span><div class="got">All 9 letters! 九個字母都拿到了！</div>
    <div class="final-word">${letters}</div>
    <button class="btn pink" data-say="${esc(shown.toLowerCase())}"><span class="spk" style="width:40px;height:40px;box-shadow:none;background:none">${SPEAKER}</span>Listen</button>
    <div class="write">Show Teacher Jon! 給老師看！</div><button class="btn wide" id="ok">OK!</button>`);
  wireSpeech(ov);
  SFX.win();
  FX.show(8);
  $("#ok", ov).onclick = () => { ov.remove(); render(); };
}
