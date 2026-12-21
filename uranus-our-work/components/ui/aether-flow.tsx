"use client";

import * as React from "react";
import { effectsPaused, onEffectsPause } from "@/lib/effects-pause";

/**
 * Aether Flow — a drifting particle network that parts around the pointer.
 *
 * Based on the 21st.dev "Aether Flow" hero background, rewritten for speed:
 * - sized to its own box (not the window), with the pixel density capped at 1.5;
 * - particle count capped (fewer on phones), neighbours found with a grid instead of
 *   checking every pair;
 * - lines drawn in a handful of batched strokes instead of one stroke per line;
 * - stops drawing when off screen or when the tab is hidden;
 * - one still frame for people who prefer reduced motion.
 *
 * Fills its nearest positioned ancestor. Pointer movement is read from the closest element marked
 * `data-aether-area` (or the parent), so content laid over the canvas still steers the particles.
 */
export type AetherFlowProps = {
  /** Particles and lines. */
  color?: string;
  /** Lines near the pointer. */
  hot?: string;
  /** Particles per 10,000 CSS px². */
  density?: number;
  /** Upper limit on desktop; phones use about 40% of it. */
  maxParticles?: number;
  /** How far apart two particles can be and still be linked, in CSS px. */
  linkDistance?: number;
  /** Radius of the pointer's push, in CSS px. */
  pointerRadius?: number;
  className?: string;
};

function rgb(hex: string): string {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h.slice(0, 6), 16) || 0;
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

const BUCKETS = 5;
/** Neighbour cells to the right and below (dx, dy pairs), so every pair of cells is compared once. */
const FORWARD = [1, 0, -1, 1, 0, 1, 1, 1];

export function AetherFlow({
  color = "#3DB0AA",
  hot = "#FF5F40",
  density = 1.1,
  maxParticles = 120,
  linkDistance = 130,
  pointerRadius = 170,
  className,
}: AetherFlowProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const area = (canvas?.closest("[data-aether-area]") as HTMLElement | null) ?? canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !area || !ctx) return;

    const base = rgb(color);
    const warm = rgb(hot);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const cap = small ? Math.round(maxParticles * 0.4) : maxParticles;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let n = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let rs = new Float32Array(0);
    // Grid for neighbour search: one linked list of particles per cell.
    let cols = 0;
    let rows = 0;
    let head = new Int32Array(0);
    const next = new Int32Array(cap);
    // Line segments per alpha bucket (x1, y1, x2, y2), cool and hot.
    const segs: number[][] = Array.from({ length: BUCKETS * 2 }, () => []);
    const mouse = { x: -1e4, y: -1e4, on: false };

    const seed = () => {
      n = Math.max(18, Math.min(cap, Math.round(((W * H) / 10000) * density)));
      xs = new Float32Array(n);
      ys = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      rs = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        xs[i] = Math.random() * W;
        ys[i] = Math.random() * H;
        vx[i] = (Math.random() - 0.5) * 0.4;
        vy[i] = (Math.random() - 0.5) * 0.4;
        rs[i] = 0.8 + Math.random() * 1.6;
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const first = W === 0;
      W = w;
      H = h;
      cols = Math.max(1, Math.ceil(W / linkDistance));
      rows = Math.max(1, Math.ceil(H / linkDistance));
      head = new Int32Array(cols * rows);
      if (first) seed();
      else {
        // keep the particles, just fold them back into the new box
        for (let i = 0; i < n; i++) {
          xs[i] = Math.min(xs[i], W);
          ys[i] = Math.min(ys[i], H);
        }
      }
    };

    const step = (k: number) => {
      const R = pointerRadius;
      for (let i = 0; i < n; i++) {
        if (xs[i] > W || xs[i] < 0) vx[i] = -vx[i];
        if (ys[i] > H || ys[i] < 0) vy[i] = -vy[i];
        if (mouse.on) {
          const dx = mouse.x - xs[i];
          const dy = mouse.y - ys[i];
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = ((R - d) / R) * 4 * k;
            xs[i] -= (dx / d) * f;
            ys[i] -= (dy / d) * f;
          }
        }
        xs[i] += vx[i] * k;
        ys[i] += vy[i] * k;
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // bin particles into the grid
      head.fill(-1);
      for (let i = 0; i < n; i++) {
        const cx = Math.min(cols - 1, Math.max(0, (xs[i] / linkDistance) | 0));
        const cy = Math.min(rows - 1, Math.max(0, (ys[i] / linkDistance) | 0));
        const c = cy * cols + cx;
        next[i] = head[c];
        head[c] = i;
      }

      for (const s of segs) s.length = 0;
      const L2 = linkDistance * linkDistance;
      const R2 = pointerRadius * pointerRadius;
      const link = (i: number, j: number) => {
        const dx = xs[i] - xs[j];
        const dy = ys[i] - ys[j];
        const d2 = dx * dx + dy * dy;
        if (d2 >= L2) return;
        const a = 1 - Math.sqrt(d2) / linkDistance;
        const b = Math.min(BUCKETS - 1, (a * BUCKETS) | 0);
        let near = false;
        if (mouse.on) {
          const mx = (xs[i] + xs[j]) / 2 - mouse.x;
          const my = (ys[i] + ys[j]) / 2 - mouse.y;
          near = mx * mx + my * my < R2;
        }
        segs[b + (near ? BUCKETS : 0)].push(xs[i], ys[i], xs[j], ys[j]);
      };
      // each cell against itself and four forward neighbours, so each pair is seen once
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          for (let i = head[cy * cols + cx]; i !== -1; i = next[i]) {
            for (let j = next[i]; j !== -1; j = next[j]) link(i, j);
            for (let o = 0; o < 8; o += 2) {
              const nx = cx + FORWARD[o];
              const ny = cy + FORWARD[o + 1];
              if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
              for (let j = head[ny * cols + nx]; j !== -1; j = next[j]) link(i, j);
            }
          }
        }
      }

      ctx.lineWidth = 1;
      for (let b = 0; b < BUCKETS * 2; b++) {
        const s = segs[b];
        if (!s.length) continue;
        const isHot = b >= BUCKETS;
        const level = ((b % BUCKETS) + 0.5) / BUCKETS;
        ctx.strokeStyle = `rgba(${isHot ? warm : base}, ${(isHot ? 0.9 : 0.5) * level})`;
        ctx.beginPath();
        for (let k = 0; k < s.length; k += 4) {
          ctx.moveTo(s[k], s[k + 1]);
          ctx.lineTo(s[k + 2], s[k + 3]);
        }
        ctx.stroke();
      }

      ctx.fillStyle = `rgba(${base}, 0.85)`;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        ctx.moveTo(xs[i] + rs[i], ys[i]);
        ctx.arc(xs[i], ys[i], rs[i], 0, Math.PI * 2);
      }
      ctx.fill();
    };

    let raf = 0;
    let last = 0;
    let onScreen = false;
    const frame = (now: number) => {
      raf = 0;
      if (!onScreen || document.hidden || effectsPaused()) return;
      // Uranus edit: 30 redraws a second while it drifts, 60 while the mouse plays with it.
      if (last && now - last < 1000 / (mouse.on ? 60 : 30) - 3) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const k = last ? Math.min((now - last) / 16.667, 3) : 1;
      last = now;
      step(k);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (reduce || raf || !onScreen || document.hidden || effectsPaused()) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      wake();
    });
    io.observe(canvas);
    const onVis = () => wake();
    document.addEventListener("visibilitychange", onVis);
    const offPause = onEffectsPause((paused) => {
      if (!paused) return wake();
      cancelAnimationFrame(raf);
      raf = 0;
    });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.on = true;
    };
    const onLeave = () => {
      mouse.on = false;
    };
    area.addEventListener("pointermove", onMove, { passive: true });
    area.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      offPause();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [color, hot, density, maxParticles, linkDistance, pointerRadius]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
  );
}

export default AetherFlow;
