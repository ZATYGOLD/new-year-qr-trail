/* One station: word board, picture, the A/B lines, then its game. */
import { DATA } from "../data.js";
import { $ } from "../core/utils.js";
import { getMe, isTeacher } from "../core/store.js";
import { pic, wordOf } from "../core/content.js";
import { GAMES } from "../games/index.js";
import { speakerButton, wireSpeech, teacherDoor } from "../ui/components.js";
import { wordBoard } from "../ui/board.js";
import { picker, changeNumber } from "./picker.js";
import { win } from "./prize.js";

const STEPS = [["Listen", "聽"], ["Say it", "說"], ["Play", "玩"], ["Write the letter", "寫字母"]];

const dialogueLine = (cls, who, en, zh, said) =>
  `<div class="say ${cls}"><span class="who">${who}</span><div><div class="en">${en}</div><div class="zh">${zh}</div></div>${speakerButton(said)}</div>`;

export function station(app, s) {
  const me = getMe();
  if (!me) return picker(app, () => station(app, s));
  const P = DATA.patterns[s.pattern];
  const game = DATA.games[s.game];
  const has = me.got.includes(s.n);
  const bold = (t) => t.replace("___", `<b>${s.word}</b>`);
  const plain = (t) => t.replace("___", s.word);
  app.innerHTML = `
    <div class="top">${isTeacher() ? '<a class="link" href="#teacher">← Teacher</a>' : ""}<span class="chip" id="title">★ Station ${s.n}</span><button class="chip me" id="me">No. <b>${me.n}</b></button></div>
    ${wordBoard(me, s.n)}
    <section class="panel hero"><span class="orb">${pic(s)}</span><div><div class="word">${s.word}</div><div class="zh">${s.zh}</div></div></section>
    <section class="lines">
      ${dialogueLine("a", "A", bold(P.ask), P.askZh.replace("___", s.zh), plain(P.ask))}
      ${dialogueLine("b", "B", bold(P.answer), P.answerZh.replace("___", s.zh), plain(P.answer))}
    </section>
    <section class="panel game"><div class="game-head"><span class="gi">${game.pic}</span><h2>${game.en} <span class="zh" style="font-size:.6em">${game.zh}</span></h2></div>
      <p class="how">${game.how}<span class="zh">${game.howZh}</span></p>
      <div class="box">${has ? `<p class="sentence">You have letter <span style="color:var(--gold)">${wordOf(me)[s.n - 1]}</span> ✓</p>` : ""}
        <button class="btn wide play">${has ? "Play again 再玩一次" : "Play! 開始！"}</button></div></section>
    <div class="steps">${STEPS.map(([en, zh], i) => `<div class="step"><b>${i + 1}</b>${en}<span class="zh">${zh}</span></div>`).join("")}</div>`;
  wireSpeech(app);
  teacherDoor($("#title", app));
  $("#me", app).onclick = () => changeNumber(app, () => station(app, s));
  const box = $(".box", app);
  $(".play", app).onclick = () => {
    GAMES[s.game](box, s, () => win(app, s), true);
    $(".game", app).scrollIntoView({ behavior: "smooth", block: "start" });
  };
}
