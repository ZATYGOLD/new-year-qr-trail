/* Choose a class number once per period; changing it clears the letters. */
import { DATA } from "../data.js";
import { $, $$ } from "../core/utils.js";
import { startMe, clearMe } from "../core/store.js";
import { FX, SFX } from "../core/effects.js";
import { teacherDoor } from "../ui/components.js";

export function picker(app, then) {
  app.innerHTML = `<section class="panel picker"><h1>What is your class number?</h1><div class="zh">你的座號是幾號？</div>
    <div class="nums">${DATA.words.map((_, i) => `<button class="tile" style="animation-delay:${i * 18}ms" data-n="${i + 1}">${i + 1}</button>`).join("")}</div></section>`;
  teacherDoor($("h1", app));
  $$(".nums .tile", app).forEach((b) => (b.onclick = () => confirm(app, Number(b.dataset.n), then)));
}

function confirm(app, n, then) {
  SFX.flip();
  app.innerHTML = `<section class="panel home-hero"><h1>Are you number <span style="color:var(--gold)">${n}</span>?</h1><div class="zh">你是 ${n} 號嗎？</div>
    <div class="row-btns"><button class="btn teal" id="yes">✓ Yes!</button><button class="btn ghost" id="no">✗ No</button></div></section>`;
  $("#yes", app).onclick = () => { startMe(n); SFX.ok(); FX.at($("#yes", app), 60); then(); };
  $("#no", app).onclick = () => picker(app, then);
}

export function changeNumber(app, then) {
  app.innerHTML = `<section class="panel home-hero"><h1>Change your number?</h1><div class="zh">要換座號嗎？你的字母會清空。</div>
    <div class="row-btns"><button class="btn pink" id="yes">Change 換</button><button class="btn ghost" id="no">Keep 不換</button></div></section>`;
  $("#yes", app).onclick = () => { clearMe(); picker(app, then); };
  $("#no", app).onclick = then;
}
