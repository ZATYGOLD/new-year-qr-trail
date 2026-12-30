/* #s1–#s9 open a station (the QR codes), #teacher opens teacher mode, anything else is home. */
import { DATA } from "./data.js";
import { $ } from "./core/utils.js";
import { isTeacher, setTeacher } from "./core/store.js";
import { closeOverlays } from "./ui/components.js";
import { home } from "./pages/home.js";
import { station } from "./pages/station.js";
import { teacher } from "./pages/teacher.js";

export function render() {
  const app = $("#app");
  closeOverlays();
  const hash = location.hash;
  const n = /^#s(\d+)$/.exec(hash)?.[1];
  const s = n && DATA.stations.find((x) => x.n === Number(n));
  if (hash === "#teacher") setTeacher(true);
  if (s) station(app, s);
  else if (hash === "#teacher" || isTeacher()) teacher(app);
  else home(app);
  window.scrollTo(0, 0);
}
