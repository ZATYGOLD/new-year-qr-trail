/* The unit's words and sentences, shaped for the games. */
import { DATA } from "../data.js";

export const L1 = DATA.pools.L1;
export const L2 = DATA.pools.L2;
export const ALL = [...L1, ...L2];
export const QUESTION_2 = DATA.patterns[2].ask;

export const ask1 = (o) => `Do you ${o.word} on New Year's Eve?`;
export const want = (o) => `I want to ${o.word}.`;
export const pic = (o) => DATA.icons[o.icon || o.word] || "";
export const poolOf = (station) => (station.opts.pool === "L2" ? L2 : L1);
export const wordOf = (me) => DATA.words[me.n - 1];

export const GAP_ITEMS = [...L1.map((o) => [o, "Do you", " on New Year's Eve?"]), ...L2.map((o) => [o, "I want to", "."])]
  .filter(([o]) => o.word.includes(" "))
  .map(([o, before, end]) => {
    const [gap, ...rest] = o.word.split(" ");
    return { o, gap, before, after: rest.join(" ") + end };
  });
export const GAP_WORDS = [...new Set(GAP_ITEMS.map((g) => g.gap))];
