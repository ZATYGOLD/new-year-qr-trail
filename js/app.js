import { drawSky } from "./core/effects.js";
import { render } from "./router.js";

drawSky();
addEventListener("hashchange", render);
render();
