/*
 * Hover previews: at most two videos play at once. Starting a third pauses the oldest,
 * so a fast sweep across the grid never decodes a wall of video.
 */
const MAX = 2;
const playing: HTMLVideoElement[] = [];

export function playPreview(v: HTMLVideoElement) {
  const at = playing.indexOf(v);
  if (at >= 0) playing.splice(at, 1);
  playing.push(v);
  while (playing.length > MAX) playing.shift()?.pause();
  v.muted = true;
  const p = v.play();
  if (p) p.catch(() => {});
}

export function stopPreview(v: HTMLVideoElement, rewind = true) {
  const at = playing.indexOf(v);
  if (at >= 0) playing.splice(at, 1);
  v.pause();
  if (rewind) v.currentTime = 0;
}

/** True on devices with a mouse, where hover previews make sense. */
export function canHover() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
