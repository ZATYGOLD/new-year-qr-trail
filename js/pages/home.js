/* Opened without a station: show the word so far and ask for a QR scan. */
import { DATA } from "../data.js";
import { $ } from "../core/utils.js";
import { getMe } from "../core/store.js";
import { teacherDoor } from "../ui/components.js";
import { wordBoard } from "../ui/board.js";
import { picker, changeNumber } from "./picker.js";
import { finale } from "./prize.js";

export function home(app) {
  const me = getMe();
  if (!me) return picker(app, () => home(app));
  const all = me.got.length === DATA.stations.length;
  app.innerHTML = `<div class="top"><span class="chip" id="title">New Year QR Trail</span><button class="chip me" id="me">No. <b>${me.n}</b></button></div>
    ${wordBoard(me)}
    <section class="panel home-hero"><span class="pic-big">${DATA.pics[all ? "trophy" : "fireworks"]}</span>
      <h1>${all ? "You did it! 你完成了！" : "Scan a station's QR code."}</h1><div class="zh">${all ? "給老師看你的單字！" : "請掃描站牌上的 QR code。"}</div>
      ${all ? '<button class="btn" id="again">See my word ★</button>' : ""}</section>`;
  teacherDoor($("#title", app));
  $("#me", app).onclick = () => changeNumber(app, () => home(app));
  if (all) $("#again", app).onclick = () => finale(me);
}
