"use client";

import { motion, useInView, useReducedMotion, type Variants } from "motion/react";
import { createContext, useContext, useRef } from "react";
import type { FilterKey } from "@/lib/i18n";

/*
 * Line-art illustrations for each filter family. They draw themselves in when
 * they scroll into view, then keep a quiet loop going (drops, flow, dust).
 * Colours come from `currentColor` (line) and --ill-accent (highlight).
 */

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 1.6, ease: [0.65, 0, 0.35, 1] as const, delay: 0.1 + i * 0.08 }, opacity: { duration: 0.2, delay: 0.1 + i * 0.08 } },
  }),
};

/**
 * Whether the looping parts (drops, flow, dust, gears) should run: only while the drawing is
 * on screen or about a quarter of a screen away, so they already move when you arrive, and never
 * for people who prefer reduced motion.
 */
const LoopsOn = createContext(true);
function useLoops() {
  const near = useContext(LoopsOn);
  const reduce = useReducedMotion();
  return near && !reduce;
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const A = "var(--ill-accent)";
/** Round for SVG attributes so server and client markup match exactly. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function P(props: React.ComponentProps<typeof motion.path> & { i?: number }) {
  const { i = 0, ...rest } = props;
  return <motion.path variants={draw} custom={i} {...S} {...rest} />;
}

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <motion.svg
      viewBox="0 0 400 400"
      className="h-full w-full overflow-visible"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-15% 0px" }}
      role="img"
      aria-label={label}
    >
      {children}
    </motion.svg>
  );
}

/** Pleat lines across a cylinder front, foreshortened toward the edges. */
function cylinderPleats(cx: number, rx: number, y1: number, y2: number, n: number) {
  let d = "";
  for (let i = 1; i < n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    const x = cx + Math.cos(a) * rx;
    d += `M${x.toFixed(1)},${y1} L${x.toFixed(1)},${y2} `;
  }
  return d;
}

function zigzag(x0: number, y0: number, w: number, h: number, n: number, skew = 0) {
  let d = `M${x0},${y0}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + (w / n) * i;
    const y = i % 2 ? y0 + h : y0;
    d += ` L${(x + (i % 2 ? skew : 0)).toFixed(1)},${y}`;
  }
  return d;
}

function gearPath(cx: number, cy: number, r: number, teeth: number, depth: number) {
  let d = "";
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = i % 4;
    const rr = k === 0 || k === 1 ? r + depth : r;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    d += `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d + "Z";
}

function Drops() {
  if (!useLoops()) return null;
  return (
    <g fill={A}>
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d="M0,-9 C4,-3 6,1 6,4 A6,6 0 0 1 -6,4 C-6,1 -4,-3 0,-9 Z"
          initial={{ x: 200 + (i - 1) * 26, y: 18, opacity: 0 }}
          animate={{ y: [18, 82], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.55, ease: "easeIn", times: [0, 0.2, 0.8, 1] }}
        />
      ))}
    </g>
  );
}

function Oil() {
  const loops = useLoops();
  return (
    <Frame label="Oil filter">
      <Drops />
      {/* spin-on canister */}
      <P i={0} d="M118,112 C118,96 282,96 282,112 L282,302 C282,320 118,320 118,302 Z" />
      <P i={1} d="M118,112 C118,128 282,128 282,112" />
      <P i={2} d={cylinderPleats(200, 82, 124, 160, 18)} strokeWidth={1.2} opacity={0.7} />
      <P i={3} d="M118,176 C118,192 282,192 282,176" />
      <P i={3} d="M118,250 C118,266 282,266 282,250" />
      <motion.rect variants={draw} custom={4} x="150" y="200" width="100" height="34" rx="4" fill={A} stroke="none" />
      {/* base plate with thread and inlet holes */}
      <P i={5} d="M108,318 C108,348 292,348 292,318 C292,296 108,296 108,318 Z" />
      <P i={6} d="M178,322 C178,332 222,332 222,322 C222,312 178,312 178,322 Z" stroke={A} />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2;
        return <motion.circle key={k} variants={draw} custom={7} cx={r2(200 + Math.cos(a) * 62)} cy={r2(322 + Math.sin(a) * 12)} r="3.5" {...S} />;
      })}
      {/* oil path */}
      <motion.path
        d="M20,360 C80,360 90,330 150,330 M250,330 C310,330 320,360 380,360"
        {...S}
        stroke={A}
        strokeDasharray="4 8"
        key={String(loops)}
        initial={{ strokeDashoffset: 0 }}
        animate={loops ? { strokeDashoffset: -48 } : undefined}
        transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      />
    </Frame>
  );
}

function Flow({ y, x0, x1, delay, stop }: { y: number; x0: number; x1: number; delay: number; stop?: number }) {
  if (!useLoops()) return null;
  return (
    <motion.circle
      r={stop ? 3.2 : 2}
      cy={y}
      fill={stop ? "currentColor" : A}
      initial={{ cx: x0, opacity: 0 }}
      animate={{ cx: stop ? [x0, stop, stop] : [x0, x1], opacity: stop ? [0, 1, 0] : [0, 1, 1, 0] }}
      transition={{ duration: stop ? 2.6 : 2.2, repeat: Infinity, delay, ease: "linear", times: stop ? [0, 0.6, 1] : [0, 0.15, 0.85, 1] }}
    />
  );
}

function Air() {
  return (
    <Frame label="Air filter">
      {/* panel in perspective */}
      <P i={0} d="M150,70 L270,110 L270,330 L150,290 Z" />
      <P i={1} d="M140,62 L282,108 L282,342 L140,298 Z" opacity={0.5} />
      {Array.from({ length: 13 }, (_, k) => {
        const t = k / 12;
        const y0 = 70 + t * 220;
        return <P key={k} i={2 + k * 0.1} d={`M150,${y0} L270,${y0 + 40}`} strokeWidth={1.1} opacity={0.75} />;
      })}
      <motion.path variants={draw} custom={3} d="M150,70 L270,110 L270,128 L150,88 Z" fill={A} stroke="none" opacity={0.9} />
      {/* air in, clean air out */}
      {[120, 170, 220, 270].map((y, k) => (
        <g key={y}>
          <Flow y={y} x0={20} x1={150} delay={k * 0.4} stop={170 + (y - 120) * 0.15} />
          <Flow y={y + 30} x0={280} x1={390} delay={k * 0.35 + 0.2} />
        </g>
      ))}
      {[110, 160, 210, 260, 310].map((y, k) => (
        <P key={y} i={5 + k * 0.1} d={`M300,${y + 20} C330,${y + 10} 350,${y + 30} 385,${y + 20}`} stroke={A} opacity={0.8} />
      ))}
    </Frame>
  );
}

function Cabin() {
  const loops = useLoops();
  return (
    <Frame label="Cabin filter">
      <P i={0} d="M110,120 L290,120 L290,280 L110,280 Z" />
      <P i={1} d={zigzag(110, 120, 180, 160, 22)} strokeWidth={1.1} opacity={0.7} />
      <motion.rect variants={draw} custom={2} x="110" y="112" width="180" height="8" fill={A} stroke="none" />
      {/* pollen and leaves caught on the face */}
      {loops &&
        [
          [150, 60],
          [210, 40],
          [255, 70],
          [180, 85],
        ].map(([x, y], k) => (
          <motion.g key={k} initial={{ x, y, opacity: 0 }} animate={{ y: [y, 112], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.4, delay: k * 0.6, repeat: Infinity, times: [0, 0.2, 0.85, 1] }}>
            <circle r="4" fill="currentColor" />
            {[0, 1, 2, 3, 4, 5].map((s) => {
              const a = (s / 6) * Math.PI * 2;
              return <line key={s} x1={r2(Math.cos(a) * 5)} y1={r2(Math.sin(a) * 5)} x2={r2(Math.cos(a) * 8)} y2={r2(Math.sin(a) * 8)} stroke="currentColor" strokeWidth={1.2} />;
            })}
          </motion.g>
        ))}
      {/* vent grille and clean air */}
      <P i={4} d="M130,330 L270,330 L270,362 L130,362 Z" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <P key={k} i={5} d={`M${145 + k * 22},334 L${145 + k * 22},358`} />
      ))}
      {[0, 1, 2].map((k) => (
        <motion.path
          key={k}
          d={`M${165 + k * 35},300 C${155 + k * 35},310 ${175 + k * 35},316 ${165 + k * 35},326`}
          {...S}
          stroke={A}
          initial={{ opacity: 0.2 }}
          animate={loops ? { opacity: [0.2, 1, 0.2] } : undefined}
          transition={{ duration: 1.8, repeat: Infinity, delay: k * 0.3 }}
        />
      ))}
    </Frame>
  );
}

function Fuel() {
  const loops = useLoops();
  const line = "M10,250 C70,250 70,200 120,200 L280,200 C330,200 330,150 390,150";
  return (
    <Frame label="Fuel filter">
      <P i={0} d={line} opacity={0.35} strokeWidth={6} />
      {/* inline canister */}
      <P i={1} d="M120,160 L280,160 C296,160 296,240 280,240 L120,240 C104,240 104,160 120,160 Z" />
      <P i={2} d="M120,160 C136,160 136,240 120,240" />
      {Array.from({ length: 16 }, (_, k) => (
        <P key={k} i={3} d={`M${140 + k * 8.5},168 L${140 + k * 8.5},232`} strokeWidth={1} opacity={0.6} />
      ))}
      <motion.rect variants={draw} custom={4} x="186" y="160" width="28" height="80" fill={A} stroke="none" opacity={0.95} />
      {/* droplets travelling the line */}
      {loops &&
        [0, 1, 2, 3, 4].map((k) => (
          <circle key={k} r="4.5" fill={A}>
            <animateMotion dur="3.2s" repeatCount="indefinite" begin={`${k * 0.64}s`} path={line} />
          </circle>
        ))}
      {/* water separated into the bowl */}
      <P i={5} d="M180,240 L180,290 C180,312 220,312 220,290 L220,240" />
      {loops && (
        <motion.path
          d="M186,292 C186,304 214,304 214,292 Z"
          fill="currentColor"
          opacity={0.55}
          initial={{ scaleY: 0.3 }}
          animate={{ scaleY: [0.3, 1, 0.3] }}
          style={{ originY: "292px" }}
          transition={{ duration: 4, repeat: Infinity }}
        />
      )}
    </Frame>
  );
}

function Atf() {
  const loops = useLoops();
  return (
    <Frame label="Transmission filter">
      <motion.g
        style={{ originX: "150px", originY: "150px" }}
        key={`big-${loops}`}
        animate={loops ? { rotate: 360 } : undefined}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      >
        <P i={0} d={gearPath(150, 150, 70, 14, 12)} />
        <P i={1} d="M150,118 A32,32 0 1 1 149.9,118 Z" stroke={A} />
      </motion.g>
      <motion.g
        style={{ originX: "262px", originY: "112px" }}
        key={`small-${loops}`}
        animate={loops ? { rotate: -560 } : undefined}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      >
        <P i={2} d={gearPath(262, 112, 40, 9, 10)} />
        <P i={2} d="M262,98 A14,14 0 1 1 261.9,98 Z" />
      </motion.g>
      {/* pan filter */}
      <P i={3} d="M60,270 L340,270 L320,340 L80,340 Z" />
      <P i={4} d={zigzag(84, 282, 232, 46, 30)} strokeWidth={1.1} opacity={0.7} />
      <motion.rect variants={draw} custom={5} x="180" y="252" width="40" height="18" rx="3" fill={A} stroke="none" />
    </Frame>
  );
}

const ART: Record<FilterKey, () => React.JSX.Element> = { oil: Oil, air: Air, cabin: Cabin, fuel: Fuel, atf: Atf };

export function FilterIllustration({ k }: { k: FilterKey }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { margin: "25% 0px 25% 0px" });
  const Art = ART[k];
  return (
    <div ref={ref} className="h-full w-full">
      <LoopsOn.Provider value={near}>
        <Art />
      </LoopsOn.Provider>
    </div>
  );
}
