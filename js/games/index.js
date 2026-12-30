import pop from "./pop.js";
import yesno from "./yesno.js";
import match from "./match.js";
import jumble from "./jumble.js";
import say from "./say.js";
import spell from "./spell.js";
import blank from "./blank.js";

/* Keys match "game" in data.js. Each game is (box, station, done, tapped) and calls done() when won. */
export const GAMES = { pop, yesno, match, jumble, say, spell, blank };
