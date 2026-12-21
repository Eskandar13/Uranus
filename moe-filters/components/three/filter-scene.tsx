"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { createFrameGate, isWeakDevice, maxCanvasDpr } from "@/lib/perf";
import { Environment, Lightformer } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { Component, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* -------------------------------------------------------------------------- */
/*  A procedural MANN-style cartridge oil filter: pleated media, two end caps,  */
/*  a perforated steel core, a gasket and a branded ring. Dust drifts in and    */
/*  is caught. Scrolling the hero pulls the element apart into an exploded view.*/
/* -------------------------------------------------------------------------- */

const MEDIA_H = 1.7;
const R_OUT = 1;
const R_IN = 0.72;
const R_HOLE = 0.5;
const CAP_R = 1.07;
const CAP_T = 0.11;

const damp = THREE.MathUtils.damp;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function makeMedia() {
  const pleats = 56;
  const shape = new THREE.Shape();
  const steps = pleats * 2;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? R_OUT : R_IN;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, R_HOLE, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: MEDIA_H, bevelEnabled: false, curveSegments: 64 });
  g.translate(0, 0, -MEDIA_H / 2);
  g.rotateX(-Math.PI / 2);
  g.computeVertexNormals();
  // shade each pleat from a bright crest to a dark valley so the folds read at any angle
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const crest = new THREE.Color("#efe2a4");
  const valley = new THREE.Color("#5f5630");
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i));
    const t = THREE.MathUtils.clamp((r - R_IN) / (R_OUT - R_IN), 0, 1);
    c.copy(valley).lerp(crest, Math.pow(t, 0.8));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

function makeCap() {
  const s = new THREE.Shape();
  s.absarc(0, 0, CAP_R, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.42, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: CAP_T,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 96,
  });
  g.translate(0, 0, -CAP_T / 2);
  g.rotateX(-Math.PI / 2);
  return g;
}

function useCanvasTexture(draw: (ctx: CanvasRenderingContext2D, size: number) => void, size = 1024) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    draw(ctx, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Text running around the top cap, drawn into a texture. */
function useRingLabel() {
  return useCanvasTexture((ctx, S) => {
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "Arial";
    const cx = S / 2;
    ctx.clearRect(0, 0, S, S);
    const label = "MOE FILTERS  •  GENUINE MANN-FILTER  •  MADE TO FIT  •  ";
    ctx.fillStyle = "#f2e11b";
    ctx.font = `700 40px ${font}, Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const radius = S * 0.405;
    const chars = label.split("");
    const total = chars.reduce((a, ch) => a + ctx.measureText(ch).width + 4, 0);
    let ang = -Math.PI / 2;
    for (const ch of chars) {
      const w = ctx.measureText(ch).width + 4;
      const step = (w / total) * Math.PI * 2;
      ang += step / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * radius, cx + Math.sin(ang) * radius);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      ang += step / 2;
    }
    // hairline rings
    ctx.strokeStyle = "rgba(242,225,27,0.55)";
    ctx.lineWidth = 3;
    for (const r of [S * 0.36, S * 0.45]) {
      ctx.beginPath();
      ctx.arc(cx, cx, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

/** Perforated steel for the centre tube. */
function usePerforation() {
  const t = useCanvasTexture((ctx, S) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = "#000";
    const n = 16;
    const step = S / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        ctx.beginPath();
        ctx.arc(x * step + step / 2 + (y % 2 ? step / 2 : 0), y * step + step / 2, step * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
  }, 256);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 3);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

function useDotTexture() {
  return useCanvasTexture((ctx, S) => {
    const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }, 64);
}

function Dust({ count, progress }: { count: number; progress: MotionValue<number> }) {
  const ref = useRef<THREE.Points>(null);
  const tex = useDotTexture();
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const state = new Float32Array(count * 4); // angle, radius, y, speed
    const spawn = (i: number, first: boolean) => {
      state[i * 4] = Math.random() * Math.PI * 2;
      state[i * 4 + 1] = first ? 1.3 + Math.random() * 2.6 : 2.6 + Math.random() * 1.4;
      state[i * 4 + 2] = (Math.random() - 0.5) * 3.2;
      state[i * 4 + 3] = 0.12 + Math.random() * 0.35;
    };
    for (let i = 0; i < count; i++) spawn(i, true);
    return { pos, col, state, spawn };
  }, [count]);

  const warm = useMemo(() => new THREE.Color("#e9d27a"), []);
  const green = useMemo(() => new THREE.Color("#46c486"), []);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((_, dt) => {
    const pts = ref.current;
    if (!pts) return;
    const d = Math.min(dt, 0.05);
    const pull = 1 + progress.get() * 1.5;
    const { pos, col, state, spawn } = data;
    for (let i = 0; i < count; i++) {
      let a = state[i * 4];
      let r = state[i * 4 + 1];
      let y = state[i * 4 + 2];
      const sp = state[i * 4 + 3];
      r -= sp * d * pull;
      a += d * (0.35 / Math.max(r, 0.6));
      y += (0 - y) * d * 0.12;
      if (r < 1.08) {
        spawn(i, false);
        a = state[i * 4];
        r = state[i * 4 + 1];
        y = state[i * 4 + 2];
      }
      state[i * 4] = a;
      state[i * 4 + 1] = r;
      state[i * 4 + 2] = y;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;
      // brightest mid-flight, fading as it is caught by the media
      const near = THREE.MathUtils.clamp((r - 1.08) / 0.6, 0, 1);
      const far = THREE.MathUtils.clamp((4 - r) / 0.8, 0, 1);
      const k = near * far * (0.35 + 0.65 * ((i % 7) / 6));
      tmp.copy(i % 5 === 0 ? green : warm).multiplyScalar(k);
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    const g = pts.geometry;
    (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (g.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.col, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        map={tex}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function FilterElement({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const scan = useRef<THREE.Group>(null);
  const intro = useRef(0);

  const media = useMemo(makeMedia, []);
  const cap = useMemo(makeCap, []);
  const ring = useRingLabel();
  const perf = usePerforation();

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const p = ease(THREE.MathUtils.clamp(progress.get() * 1.25, 0, 1));
    intro.current = damp(intro.current, 1, 1.6, d);
    const it = ease(intro.current);

    if (spin.current) spin.current.rotation.y += d * (reduced ? 0.04 : 0.22 + p * 0.5);
    if (tilt.current) {
      const px = reduced ? 0 : state.pointer.x;
      const py = reduced ? 0 : state.pointer.y;
      tilt.current.rotation.x = damp(tilt.current.rotation.x, 0.38 - py * 0.14 + p * 0.22, 3, d);
      tilt.current.rotation.z = damp(tilt.current.rotation.z, -0.18 - px * 0.1, 3, d);
      tilt.current.position.y = damp(tilt.current.position.y, Math.sin(state.clock.elapsedTime * 0.8) * 0.05 - (1 - it) * 0.6, 4, d);
      const sc = 0.82 + 0.18 * it;
      tilt.current.scale.setScalar(sc);
    }
    const gap = p * 1.05;
    if (top.current) top.current.position.y = MEDIA_H / 2 + CAP_T / 2 + gap;
    if (bottom.current) bottom.current.position.y = -MEDIA_H / 2 - CAP_T / 2 - gap;
    if (core.current) core.current.position.y = p * 0.15;
    if (scan.current) {
      const t = state.clock.elapsedTime;
      scan.current.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.78;
      scan.current.rotation.y += d * 0.6;
    }
  });

  return (
    <group ref={tilt}>
      <group ref={spin}>
        {/* pleated media */}
        <mesh geometry={media} castShadow>
          <meshStandardMaterial vertexColors roughness={0.86} metalness={0} flatShading />
        </mesh>

        {/* perforated steel core */}
        <mesh ref={core}>
          <cylinderGeometry args={[R_HOLE - 0.02, R_HOLE - 0.02, MEDIA_H + 0.02, 48, 1, true]} />
          <meshStandardMaterial color="#c2cbc4" metalness={1} roughness={0.32} alphaMap={perf} alphaTest={0.5} side={THREE.DoubleSide} />
        </mesh>

        {/* top cap, gasket and branded ring */}
        <group ref={top}>
          <mesh geometry={cap}>
            <meshPhysicalMaterial color="#0a5a32" roughness={0.3} metalness={0.25} clearcoat={1} clearcoatRoughness={0.18} />
          </mesh>
          <mesh position={[0, CAP_T / 2 + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.58, 1.0, 128]} />
            <meshBasicMaterial map={ring} transparent toneMapped={false} depthWrite={false} />
          </mesh>
          <mesh position={[0, CAP_T / 2 + 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.5, 0.045, 24, 96]} />
            <meshStandardMaterial color="#101412" roughness={0.55} />
          </mesh>
        </group>

        {/* bottom cap */}
        <group ref={bottom}>
          <mesh geometry={cap}>
            <meshPhysicalMaterial color="#0a5a32" roughness={0.3} metalness={0.25} clearcoat={1} clearcoatRoughness={0.18} />
          </mesh>
        </group>
      </group>

      {/* inspection ring sweeping up and down the element */}
      <group ref={scan}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.42, 0.006, 8, 160]} />
          <meshBasicMaterial color="#f2e11b" toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.12, 1.42, 128]} />
          <meshBasicMaterial color="#f2e11b" transparent opacity={0.06} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Drives the canvas (frameloop "demand") at a capped rate instead of the screen's refresh rate:
 * 30 frames a second during the opening animation, 24 while the filter just turns, 30 while the
 * page scrolls and 60 for a moment after the pointer moves. Weak devices get 24 / 20 / 24 / 30.
 */
function FrameDriver({ progress, visible, focused, weak }: { progress: MotionValue<number>; visible: boolean; focused: boolean; weak: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const openingUntil = performance.now() + 2500;
    let pointerUntil = 0;
    let scrollUntil = 0;
    const gate = createFrameGate();
    const bump = () => {
      pointerUntil = performance.now() + 1200;
    };
    window.addEventListener("pointermove", bump, { passive: true });
    const unsubscribe = progress.on("change", () => {
      scrollUntil = performance.now() + 600;
    });
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // another window has focus: finish the opening animation, then hold the last frame
      if (!focused && now > openingUntil) return;
      const fps =
        now < pointerUntil ? (weak ? 30 : 60) : now < scrollUntil || now < openingUntil ? (weak ? 24 : 30) : weak ? 20 : 24;
      if (gate(now, fps)) invalidate();
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", bump);
      unsubscribe();
    };
  }, [invalidate, progress, visible, focused, weak]);
  return null;
}

function Rig({
  progress,
  reduced,
  mobile,
  weak,
  visible,
  focused,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
  mobile: boolean;
  weak: boolean;
  visible: boolean;
  focused: boolean;
}) {
  return (
    <>
      <FrameDriver progress={progress} visible={visible} focused={focused} weak={weak || reduced} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.9} color="#fff4d6" />
      <directionalLight position={[-4, 1.5, -3]} intensity={1.6} color="#46c486" />
      <pointLight position={[0, -2.4, 2.2]} intensity={6} distance={7} color="#f2e11b" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -2]} scale={[10, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.4} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 1.5, 1]} color="#46c486" />
        <Lightformer form="ring" intensity={2.4} position={[4, 2, 3]} scale={2} color="#f2e11b" />
      </Environment>
      <group scale={mobile ? 0.8 : 0.8}>
        <FilterElement progress={progress} reduced={reduced} />
        {!reduced && <Dust count={weak ? 300 : mobile ? 420 : 600} progress={progress} />}
      </group>
    </>
  );
}

class GLBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function FilterScene({
  progress,
  fallback,
  className,
}: {
  progress: MotionValue<number>;
  fallback: React.ReactNode;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [focused, setFocused] = useState(true);
  const [ready, setReady] = useState(false);
  const [env, setEnv] = useState<{ ok: boolean; reduced: boolean; mobile: boolean; weak: boolean; dpr: number } | null>(null);

  useEffect(() => {
    const weak = isWeakDevice();
    setEnv({
      ok: hasWebGL(),
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      mobile: window.matchMedia("(max-width: 768px)").matches,
      weak,
      dpr: maxCanvasDpr(weak),
    });
    // Build the 3D scene only once the page has painted and the browser is idle, so its setup
    // (shaders, lighting, geometry) doesn't compete with the first screen appearing.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idle = 0;
    const timer = window.setTimeout(() => {
      if (w.requestIdleCallback) idle = w.requestIdleCallback(() => setReady(true), { timeout: 1200 });
      else setReady(true);
    }, 150);
    // Stop drawing while another window or tab has focus.
    const onFocus = () => setFocused(true);
    const onBlur = () => setFocused(false);
    setFocused(document.hasFocus());
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);
    const el = wrap.current;
    const io = el ? new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" }) : null;
    if (el && io) io.observe(el);
    return () => {
      window.clearTimeout(timer);
      if (idle && w.cancelIdleCallback) w.cancelIdleCallback(idle);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
      io?.disconnect();
    };
  }, []);


  return (
    <div ref={wrap} className={className}>
      {env && !env.ok && fallback}
      {env?.ok && ready && (
        <GLBoundary fallback={fallback}>
          <Canvas
            className="animate-fade-in"
            frameloop={visible ? "demand" : "never"}
            dpr={[1, env.dpr]}
            camera={{ position: [0, 0.35, 6.2], fov: 32 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            style={{ background: "transparent" }}
            aria-hidden
          >
            <Rig progress={progress} reduced={env.reduced} mobile={env.mobile} weak={env.weak} visible={visible} focused={focused} />
          </Canvas>
        </GLBoundary>
      )}
    </div>
  );
}
