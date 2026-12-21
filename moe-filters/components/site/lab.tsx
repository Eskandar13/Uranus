"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Eyebrow, Reveal, SplitWords } from "@/components/motion/primitives";
import type { Dict } from "@/lib/i18n";
import { createFrameGate, isWeakDevice, maxCanvasDpr } from "@/lib/perf";
import { cn } from "@/lib/utils";

/*
 * Filtration lab: a small particle simulation. Dirt, metal wear and soot travel
 * left to right with the oil. The pleated media catches them; switch it off and
 * they run on into the engine. The pointer stirs the flow.
 */

type Kind = 0 | 1 | 2; // dirt, metal, soot
interface Particle {
  x: number;
  y: number;
  vx: number;
  r: number;
  kind: Kind;
  ph: number;
  stuck: boolean;
  sx: number;
  sy: number;
  age: number;
}
interface Tracer {
  x: number;
  y: number;
  v: number;
  len: number;
  ph: number;
}

const COLORS: Record<Kind, string> = { 0: "#b08a55", 1: "#dfe7e1", 2: "#7d8f84" };
const MEMBRANE_X = 0.56;

export function Lab({ d }: { d: Dict }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [on, setOn] = useState(true);
  const onRef = useRef(true);
  const [stats, setStats] = useState({ stopped: 0, reaching: 0, wear: 0 });

  useEffect(() => {
    onRef.current = on;
  }, [on]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let spawnAcc = 0;
    let stopped = 0;
    let reaching = 0;
    let wear = 0;
    let membraneAlpha = 1;
    let statT = 0;
    const particles: Particle[] = [];
    const tracers: Tracer[] = [];
    const pointer = { x: -999, y: -999, active: false };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = maxCanvasDpr();
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      tracers.length = 0;
      const n = Math.round(W / 22);
      for (let i = 0; i < n; i++) tracers.push(newTracer(Math.random() * W));
    };
    const pipeTop = () => H * 0.16;
    const pipeBot = () => H * 0.84;
    const newTracer = (x: number): Tracer => ({
      x,
      y: pipeTop() + 8 + Math.random() * (pipeBot() - pipeTop() - 16),
      v: 70 + Math.random() * 60,
      len: 10 + Math.random() * 26,
      ph: Math.random() * Math.PI * 2,
    });
    const spawn = () => {
      const kind = (Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : 2) as Kind;
      const r = kind === 0 ? 2.2 + Math.random() * 2.6 : kind === 1 ? 1.3 + Math.random() * 1.3 : 1.6 + Math.random() * 1.4;
      particles.push({
        x: -8,
        y: pipeTop() + 10 + Math.random() * (pipeBot() - pipeTop() - 20),
        vx: 60 + Math.random() * 70,
        r,
        kind,
        ph: Math.random() * Math.PI * 2,
        stuck: false,
        sx: 0,
        sy: 0,
        age: 0,
      });
    };

    const membraneX = () => W * MEMBRANE_X;
    const pleat = (y: number) => {
      const p = 16;
      const t = ((y - pipeTop()) % p) / p;
      return membraneX() + (t < 0.5 ? t * 2 : 2 - t * 2) * 18 - 9;
    };

    const step = (dt: number, time: number) => {
      const filterOn = onRef.current;
      membraneAlpha += ((filterOn ? 1 : 0.12) - membraneAlpha) * Math.min(1, dt * 6);

      spawnAcc += dt * (W / 26);
      while (spawnAcc > 1) {
        spawn();
        spawnAcc -= 1;
      }

      for (const t of tracers) {
        t.x += t.v * dt;
        if (t.x - t.len > W) Object.assign(t, newTracer(-t.len));
      }

      let hits = 0;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.stuck) {
          if (!filterOn) {
            p.stuck = false;
            p.vx = 40 + Math.random() * 60;
          } else {
            p.x = p.sx + Math.sin(time * 3 + p.ph) * 0.6;
            p.y = p.sy;
            continue;
          }
        }
        p.x += p.vx * dt;
        p.y += Math.sin(time * 1.6 + p.ph) * 10 * dt;
        // pointer stirs the flow
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 80 && dist > 0.1) {
            const f = (1 - dist / 80) * 160 * dt;
            p.x += (dx / dist) * f;
            p.y += (dy / dist) * f;
          }
        }
        p.y = Math.min(pipeBot() - p.r - 2, Math.max(pipeTop() + p.r + 2, p.y));
        const face = pleat(p.y) - 9 - p.r;
        if (filterOn && p.x >= face && p.x < face + 30) {
          p.stuck = true;
          p.sx = face - Math.random() * 6;
          p.sy = p.y;
          stopped++;
          continue;
        }
        if (p.x > W + 10) {
          particles.splice(i, 1);
          reaching++;
          hits++;
        }
      }
      // cap the caught layer: oldest flakes away
      let stuckCount = 0;
      for (const p of particles) if (p.stuck) stuckCount++;
      if (stuckCount > 420) {
        const idx = particles.findIndex((p) => p.stuck);
        if (idx >= 0) particles.splice(idx, 1);
      }
      wear += hits * 0.012;
      wear *= Math.pow(filterOn ? 0.55 : 0.82, dt);
      wear = Math.min(1, wear);
    };

    const render = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const top = pipeTop();
      const bot = pipeBot();
      const mx = membraneX();

      // pipe
      const g = ctx.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, "rgba(15,58,35,0.65)");
      g.addColorStop(0.5, "rgba(6,26,16,0.35)");
      g.addColorStop(1, "rgba(15,58,35,0.65)");
      ctx.fillStyle = g;
      ctx.fillRect(0, top, W, bot - top);
      ctx.strokeStyle = "rgba(238,243,234,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, top);
      ctx.lineTo(W, top);
      ctx.moveTo(0, bot);
      ctx.lineTo(W, bot);
      ctx.stroke();

      // engine zone wash: warms up as wear rises
      const eg = ctx.createLinearGradient(W * 0.78, 0, W, 0);
      eg.addColorStop(0, "rgba(0,0,0,0)");
      eg.addColorStop(1, `rgba(${Math.round(70 + wear * 160)}, ${Math.round(196 - wear * 120)}, ${Math.round(134 - wear * 100)}, ${0.1 + wear * 0.25})`);
      ctx.fillStyle = eg;
      ctx.fillRect(W * 0.78, top, W * 0.22, bot - top);

      // oil tracers
      ctx.lineCap = "round";
      for (const t of tracers) {
        const y = t.y + Math.sin(time * 1.2 + t.ph) * 3;
        const grad = ctx.createLinearGradient(t.x - t.len, 0, t.x, 0);
        grad.addColorStop(0, "rgba(242,225,27,0)");
        grad.addColorStop(1, t.x > mx ? "rgba(242,225,27,0.55)" : "rgba(214,190,110,0.32)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(t.x - t.len, y);
        ctx.lineTo(t.x, y);
        ctx.stroke();
      }

      // membrane
      ctx.save();
      ctx.globalAlpha = membraneAlpha;
      ctx.fillStyle = "rgba(230,215,156,0.10)";
      ctx.fillRect(mx - 12, top, 24, bot - top);
      ctx.strokeStyle = "rgba(230,215,156,0.95)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let y = top; y <= bot; y += 2) {
        const x = pleat(y);
        if (y === top) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      if (membraneAlpha < 0.6) {
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = "rgba(238,243,234,0.25)";
        ctx.beginPath();
        ctx.moveTo(mx, top);
        ctx.lineTo(mx, bot);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // particles
      for (const p of particles) {
        ctx.globalAlpha = p.stuck ? 0.85 : 1;
        ctx.fillStyle = COLORS[p.kind];
        ctx.beginPath();
        if (p.kind === 0) {
          // irregular grit
          ctx.moveTo(p.x + p.r, p.y);
          for (let k = 1; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + p.ph;
            const rr = p.r * (0.7 + 0.3 * Math.sin(p.ph * 3 + k));
            ctx.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
          }
          ctx.closePath();
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
        if (p.kind === 1 && !p.stuck) {
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillRect(p.x - 0.5, p.y - p.r - 1.5, 1, 1);
        }
      }
      ctx.globalAlpha = 1;

      // pointer ring
      if (pointer.active) {
        ctx.strokeStyle = "rgba(242,225,27,0.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(242,225,27,0.9)";
        ctx.fill();
      }
    };

    // capped rate: 30 frames a second (60 while the pointer stirs the flow), 24 on weak devices
    const weak = isWeakDevice();
    const gate = createFrameGate();
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (!gate(now, weak ? 24 : pointer.active ? 60 : 30)) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const time = now / 1000;
      step(reduce ? dt * 0.4 : dt, time);
      render(time);
      statT += dt;
      if (statT > 0.25) {
        statT = 0;
        setStats({ stopped, reaching, wear });
      }
      raf = requestAnimationFrame(loop);
    };

    resize();
    // pre-warm so the first frame already shows a caught layer
    for (let i = 0; i < 360; i++) step(1 / 30, i / 30);
    render(0);

    const ro = new ResizeObserver(() => {
      const prevW = W;
      resize();
      if (prevW && W !== prevW) {
        const k = W / prevW;
        for (const p of particles) {
          p.x *= k;
          p.sx *= k;
        }
      }
      render(performance.now() / 1000);
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(wrap);

    const rtl = () => getComputedStyle(canvas).direction === "rtl";
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      pointer.x = rtl() ? r.width - x : x;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };
    const leave = () => {
      pointer.active = false;
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, [reduce]);

  const fmt = (n: number) => n.toLocaleString(d.locale === "ar" ? "ar-SY" : "en-US");

  return (
    <section id="lab" className="relative py-24 md:py-36" aria-labelledby="lab-title">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col lg:col-span-4">
          <Eyebrow>{d.lab.eyebrow}</Eyebrow>
          <SplitWords as="h2" text={d.lab.title} className="font-display mt-5 block text-[clamp(2.4rem,4.6vw,4.4rem)] font-[750]" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[40ch] text-pretty text-lg text-fg-muted">{d.lab.lead}</p>
          </Reveal>

          <Reveal delay={0.2} className="mt-10">
            <div role="group" aria-label={d.lab.media} className="inline-flex rounded-full border border-line-strong p-1">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={on === v}
                  onClick={() => setOn(v)}
                  className={cn(
                    "relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                    on === v ? (v ? "text-ink-fg" : "text-fg") : "text-fg-muted hover:text-fg",
                  )}
                >
                  {on === v && (
                    <motion.span
                      layoutId="lab-toggle"
                      className={cn("absolute inset-0 rounded-full", v ? "bg-signal" : "bg-[#7a3b22]")}
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative">{v ? d.lab.on : d.lab.off}</span>
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.25} className="mt-auto pt-10">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
              <div className="bg-ink p-5">
                <dt className="eyebrow text-fg-dim">{d.lab.stopped}</dt>
                <dd className="font-display mt-2 text-4xl font-[650] tabular-nums text-signal">{fmt(stats.stopped)}</dd>
              </div>
              <div className="bg-ink p-5">
                <dt className="eyebrow text-fg-dim">{d.lab.reaching}</dt>
                <dd className={cn("font-display mt-2 text-4xl font-[650] tabular-nums", on ? "text-fg" : "text-[#e0845c]")}>{fmt(stats.reaching)}</dd>
              </div>
              <div className="col-span-2 bg-ink p-5">
                <dt className="eyebrow flex justify-between text-fg-dim">
                  <span>{d.lab.wear}</span>
                  <span className="tabular-nums">{Math.round(stats.wear * 100)}%</span>
                </dt>
                <dd className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full transition-[width,background-color] duration-300"
                    style={{ width: `${Math.max(2, stats.wear * 100)}%`, background: stats.wear > 0.3 ? "#e0845c" : "var(--leaf)" }}
                  />
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-8" delay={0.1}>
          <div className="relative overflow-hidden rounded-[28px] border border-line bg-ink-2 md:rounded-[36px]">
            <div className="bg-blueprint absolute inset-0 opacity-70" />
            <div ref={wrapRef} className="relative h-[420px] md:h-[560px]">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y rtl:-scale-x-100"
                aria-label={`${d.lab.title} ${d.lab.inlet} → ${d.lab.media} → ${d.lab.outlet}`}
                role="img"
              />
            </div>
            <span className="eyebrow pointer-events-none absolute start-5 top-5 text-fg-muted md:start-7 md:top-7">{d.lab.inlet}</span>
            <span
              className="eyebrow pointer-events-none absolute top-5 -translate-x-1/2 text-signal md:top-7 rtl:translate-x-1/2"
              style={{ insetInlineStart: `${MEMBRANE_X * 100}%` }}
            >
              {d.lab.media}
            </span>
            <span className="eyebrow pointer-events-none absolute end-5 top-5 text-fg-muted md:end-7 md:top-7">{on ? d.lab.outlet : d.lab.reaching}</span>
            <span className="eyebrow pointer-events-none absolute bottom-5 start-5 text-fg-dim md:bottom-7 md:start-7">↳ {d.lab.hint}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
