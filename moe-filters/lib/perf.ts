/*
 * Performance helpers shared by the animated parts of the page.
 *
 * Every effect redraws at a capped rate (24–60 times a second) instead of the screen's refresh
 * rate: on a 120–144 Hz screen requestAnimationFrame fires 2–2.4 times more often than on a
 * 60 Hz one, and redrawing a 3D scene or a full canvas that often costs CPU and GPU for no
 * visible gain.
 */

/** 4 cores or fewer, or 4 GB of memory or less: drop to lighter settings. */
export function isWeakDevice() {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4;
}

/** Highest canvas resolution we render at (screens with 2x or 3x pixels get 1.5x). */
export function maxCanvasDpr(weak = isWeakDevice()) {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, weak ? 1.25 : 1.5);
}

/**
 * Frame gate for a requestAnimationFrame loop: returns true when a new frame is due at `fps`.
 * Keeps the average rate on target on any refresh rate (60, 120, 144 Hz...).
 */
export function createFrameGate() {
  let last = -Infinity;
  return (now: number, fps: number) => {
    const interval = 1000 / fps;
    if (now - last < interval - 1) return false;
    // step forward by whole intervals so 144 Hz settles on 60 on average, without drifting
    last = now - last > interval * 2 ? now : last + interval;
    return true;
  };
}
