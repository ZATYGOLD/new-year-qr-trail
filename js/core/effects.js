/* Night sky, fireworks bursts and small sound effects. No files: all drawn and synthesized here. */
import { $, later } from "./utils.js";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function drawSky(count = 70) {
  let html = '<i class="shoot"></i>';
  for (let i = 0; i < count; i++) {
    const s = 1 + Math.random() * 2.4;
    html += `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;--d:${2 + Math.random() * 4}s;--w:${-Math.random() * 5}s"></i>`;
  }
  $("#stars").innerHTML = html;
}

export const FX = (() => {
  const COLORS = ["#FFC83D", "#FF4F9A", "#2DD4BF", "#8B7CFF", "#FFFFFF", "#60A5FA"];
  const cv = $("#fx");
  const ctx = cv.getContext("2d");
  let parts = [];
  let running = false;
  let dpr = 1;
  const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
  size();
  addEventListener("resize", size);

  function frame() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = "lighter";
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.06; p.x += p.vx; p.y += p.vy; p.life--;
      ctx.globalAlpha = Math.min(1, p.life / 30);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x * dpr, p.y * dpr, p.r * dpr, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(frame);
    else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  }

  function burst(x, y, n = 70) {
    if (calm()) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 5.5;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: 1.6 + Math.random() * 2.4, life: 50 + Math.random() * 50, c: COLORS[i % COLORS.length] });
    }
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  const at = (el, n) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n); };
  const show = (k = 6) => { for (let i = 0; i < k; i++) later(i * 260, () => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.12 + Math.random() * 0.4), 80)); };
  return { burst, at, show };
})();

export const SFX = (() => {
  let ac = null;
  const audio = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); }
    if (ac && ac.state === "suspended") ac.resume();
    return ac;
  };
  addEventListener("pointerdown", audio, { passive: true });

  function tone(f, t0, dur, type = "sine", vol = 0.18) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t0, dur, vol = 0.25) {
    const a = audio(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = b; g.gain.value = vol;
    s.connect(g).connect(a.destination); s.start(a.currentTime + t0);
  }
  return {
    ok: () => { tone(880, 0, 0.15); tone(1320, 0.1, 0.25); },
    no: () => { tone(220, 0, 0.18, "triangle", 0.2); tone(165, 0.12, 0.25, "triangle", 0.2); },
    pop: () => { noise(0, 0.35); tone(1200, 0, 0.2, "triangle", 0.08); },
    flip: () => tone(660, 0, 0.08, "square", 0.05),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, "triangle", 0.16)); noise(0.5, 0.5, 0.2); },
  };
})();
