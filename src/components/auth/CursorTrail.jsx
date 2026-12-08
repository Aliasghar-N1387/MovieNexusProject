import { useEffect, useRef } from "react";

const MAX = 180; // maximum particles alive at once

// Pre-renders a soft glow once, so each particle is a cheap drawImage call.
function makeSprite(size, stops) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export default function CursorTrail() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const parts = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let prev = 0;
    let last = null;

    // Colors: gold and crimson come from the site theme.
    const sprites = {
      gold: makeSprite(64, [
        [0, "rgba(255,240,200,0.55)"],
        [0.3, "rgba(232,184,75,0.28)"],
        [1, "rgba(232,184,75,0)"],
      ]),
      red: makeSprite(64, [
        [0, "rgba(255,200,190,0.45)"],
        [0.3, "rgba(215,38,61,0.22)"],
        [1, "rgba(215,38,61,0)"],
      ]),
      smoke: makeSprite(64, [
        [0, "rgba(150,135,125,0.5)"],
        [0.5, "rgba(110,98,90,0.22)"],
        [1, "rgba(110,98,90,0)"],
      ]),
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (x, y, vx, vy) => {
      if (parts.length >= MAX) parts.shift();
      const r = Math.random();
      const smoke = r < 0.3; // 30% smoke, 70% embers
      parts.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: vx * 0.08 + (Math.random() - 0.5) * 0.8,
        vy: vy * 0.08 - (smoke ? 0.3 : 0.9) - Math.random() * 0.6,
        life: 0,
        max: smoke ? 70 + Math.random() * 40 : 35 + Math.random() * 35,
        size: smoke ? 26 + Math.random() * 24 : 10 + Math.random() * 16,
        kind: smoke ? "smoke" : r < 0.65 ? "gold" : "red",
        seed: Math.random() * 6.28,
      });
    };

    const tick = (now) => {
      const dt = Math.min((now - prev) / 16.67, 3);
      prev = now;
      ctx.clearRect(0, 0, w, h);

      for (let i = parts.length - 1; i >= 0; i -= 1) {
        const p = parts[i];
        p.life += dt;
        if (p.life >= p.max) {
          parts.splice(i, 1);
          continue;
        }
        const k = p.life / p.max;
        p.vx += Math.sin(p.life * 0.12 + p.seed) * 0.03 * dt; // gentle turbulence
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const isSmoke = p.kind === "smoke";
        const s = isSmoke ? p.size * (1 + k * 1.2) : p.size * (1 - k * 0.5);
        const fade = Math.min(k * 6, 1) * (1 - k); // soft fade in, long fade out
        ctx.globalCompositeOperation = isSmoke ? "source-over" : "lighter";
        ctx.globalAlpha = isSmoke ? fade * 0.7 : fade * fade * 0.8;
        ctx.drawImage(sprites[p.kind], p.x - s / 2, p.y - s / 2, s, s);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = parts.length ? requestAnimationFrame(tick) : 0; // stops when nothing is left
    };

    const onMove = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const px = last ? last.x : x;
      const py = last ? last.y : y;
      const dx = x - px;
      const dy = y - py;
      const n = Math.max(1, Math.min(Math.ceil(Math.hypot(dx, dy) / 18), 6));
      for (let i = 1; i <= n; i += 1)
        spawn(px + (dx * i) / n, py + (dy * i) / n, dx, dy);
      last = { x, y };
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      last = null;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
