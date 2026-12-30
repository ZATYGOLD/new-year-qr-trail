/* The student's nine-letter word: won letters in gold, this station starred. */
import { DATA } from "../data.js";
import { wordOf } from "../core/content.js";

export function wordBoard(me, here = 0) {
  const word = wordOf(me);
  const slots = DATA.stations.map(({ n }) => {
    const has = me.got.includes(n);
    const cls = has ? "got" : n === here ? "here" : "";
    return `<div class="slot ${cls}">${has ? word[n - 1] : n === here ? "★" : "?"}<small>${n}</small></div>`;
  }).join("");
  return `<section class="panel board-wrap"><div class="board-title"><h2>My secret word <span class="zh">我的祕密單字</span></h2>
    <span class="count">${me.got.length} / ${DATA.stations.length}</span></div><div class="board">${slots}</div></section>`;
}
