/* Per-iPad state: the student's number and letters, and teacher mode. Both last one class period. */
const PERIOD_MS = 50 * 60000;
const ME_KEY = "nyMe";
const TEACHER_KEY = "nyTeacher";
const memory = {};

export const store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)) ?? memory[key] ?? null; } catch (e) { return memory[key] ?? null; }
  },
  set(key, value) {
    memory[key] = value;
    try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  },
};

const fresh = (t) => t && Date.now() - t < PERIOD_MS;

export function getMe() {
  const me = store.get(ME_KEY);
  return me && fresh(me.t) ? me : null;
}
export const startMe = (n) => store.set(ME_KEY, { n, t: Date.now(), got: [] });
export const saveMe = (me) => store.set(ME_KEY, me);
export const clearMe = () => store.set(ME_KEY, null);

export const isTeacher = () => Boolean(fresh(store.get(TEACHER_KEY)));
export const setTeacher = (on) => store.set(TEACHER_KEY, on ? Date.now() : null);
