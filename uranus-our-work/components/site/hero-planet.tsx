"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { BeltPlanetParams } from "@/components/ui/asteroid-belt-planet";
import { cn } from "@/lib/utils";

// three.js and the planet live in their own chunk, fetched only after the page has loaded.
const AsteroidBeltPlanet = dynamic(() => import("@/components/ui/asteroid-belt-planet"), { ssr: false });

/** Uranus in the brand colours: a pale ice giant with soft bands and a thin, steep ring of rocks. */
const BASE: Partial<BeltPlanetParams> = {
  ink: "#dff7f3",
  mid: "#3db0aa",
  background: "#051316",
  craters: 0.12,
  relief: 0.35,
  maria: 0.3,
  bands: 0.75,
  spin: 0.6,
  lightAngle: 140,
  lightFront: 0.32,
  beltInner: 1.5,
  beltOuter: 2.3,
  thickness: 0.06,
  tilt: 16,
  roll: 62,
  haze: 0.8,
  beltShadow: 0.7,
  stipple: "dither",
  levels: 5,
  grain: 0.8,
  exposure: 1.1,
  seed: 7,
};

const DESKTOP: Partial<BeltPlanetParams> = {
  ...BASE,
  center: [0.72, 0.5],
  size: 0.92,
  rocks: 2400,
  dust: 0.55,
  stars: 0.8,
  stippleSize: 1.5,
};

const MOBILE: Partial<BeltPlanetParams> = {
  ...BASE,
  center: [0.5, 0.29],
  size: 1.25,
  rocks: 1000,
  dust: 0.3,
  stars: 0.6,
  stippleSize: 1.5,
};

/** Portrait tablets: the phone layout, with a smaller planet so it clears the words below. */
const TABLET: Partial<BeltPlanetParams> = {
  ...MOBILE,
  center: [0.5, 0.27],
  size: 0.98,
  rocks: 1600,
  dust: 0.4,
};

type Mode = { params: Partial<BeltPlanetParams>; interactive: boolean; renderScale: number; idleFps: number };

/** Devices with few processor cores or little memory get fewer rocks and dust, and a slower turn. */
const lighter = (p: Partial<BeltPlanetParams>): Partial<BeltPlanetParams> => ({
  ...p,
  rocks: Math.round((p.rocks ?? 2400) * 0.6),
  dust: (p.dust ?? 0.5) * 0.7,
});
const LITE = new Map([DESKTOP, MOBILE, TABLET].map((p) => [p, lighter(p)]));

function isWeakDevice() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

/**
 * True when WebGL runs on a real GPU and the device is not very low-end. Without a GPU the browser
 * draws WebGL in software, which would make the page stutter, so the CSS stand-in stays instead.
 */
function canRunPlanet() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ??
      c.getContext("webgl", { failIfMajorPerformanceCaveat: true })) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/** Waits for the page to finish loading and the browser to go idle, then calls `go`. */
function afterLoad(go: () => void) {
  let cancelled = false;
  let id = 0;
  const idle = () => {
    if (cancelled) return;
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) id = ric(() => !cancelled && go(), { timeout: 1500 });
    else id = window.setTimeout(() => !cancelled && go(), 250);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", idle);
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    if (cic) cic(id);
    window.clearTimeout(id);
  };
}

/**
 * The hero's planet. The headline is plain HTML in the hero and paints first; this mounts the
 * WebGL scene afterwards and fades it in over the CSS stand-in.
 */
export function HeroPlanet({ scopeId }: { scopeId: string }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [ready, setReady] = useState(false);
  const scope = useRef<HTMLElement | null>(null);

  useEffect(() => {
    scope.current = document.getElementById(scopeId);
    // Side by side (planet right, words left) only on wide landscape screens, as in hero.tsx.
    // Phones and portrait tablets get the planet above the words. Turning a tablet switches live.
    const wide = window.matchMedia("(min-width: 768px) and (orientation: landscape)");
    let listening = false;
    const pick = () => {
      const phone = window.matchMedia("(max-width: 767px)").matches;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const base = wide.matches ? DESKTOP : phone ? MOBILE : TABLET;
      const weak = isWeakDevice();
      setMode({
        params: weak ? (LITE.get(base) ?? base) : base,
        interactive: !coarse,
        renderScale: phone ? 0.6 : 1,
        idleFps: weak ? 24 : 30,
      });
    };
    const stop = afterLoad(() => {
      if (!canRunPlanet()) return;
      pick();
      wide.addEventListener("change", pick);
      listening = true;
    });
    return () => {
      stop?.();
      if (listening) wide.removeEventListener("change", pick);
    };
  }, [scopeId]);

  if (!mode) return null;
  return (
    <>
      <div className={cn("absolute inset-0 transition-opacity duration-[1600ms] ease-out", ready ? "opacity-100" : "opacity-0")}>
        <AsteroidBeltPlanet
          height="100%"
          params={mode.params}
          interactive={mode.interactive}
          shatter={mode.interactive}
          scope={scope}
          renderScale={mode.renderScale}
          idleFps={mode.idleFps}
          onReady={() => setReady(true)}
          aria-label="Uranus with a ring of rocks orbiting it"
        />
      </div>
      {mode.interactive && (
        <p
          className={cn(
            "pointer-events-none absolute bottom-8 right-[var(--gutter)] z-10 hidden text-sm text-haze transition-opacity delay-[2400ms] duration-1000 lg:block",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          Drag the ring, or throw a rock at the headline.
        </p>
      )}
    </>
  );
}
