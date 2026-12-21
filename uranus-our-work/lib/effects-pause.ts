/**
 * Lets an overlay (the full-screen viewer) pause the page's animations underneath it, so the
 * planet, carousel, particles and loop rows stop drawing while nobody can see them.
 */
type Listener = (paused: boolean) => void;

const listeners = new Set<Listener>();
let holds = 0;

/** True while something covers the page. */
export const effectsPaused = () => holds > 0;

/** Pause every effect until the returned function is called. Safe to call more than once. */
export function pauseEffects() {
  holds++;
  if (holds === 1) listeners.forEach((l) => l(true));
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds--;
    if (holds === 0) listeners.forEach((l) => l(false));
  };
}

/** Listen for pause and resume. Returns the unsubscribe function. */
export function onEffectsPause(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
