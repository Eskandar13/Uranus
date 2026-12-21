"use client";

import { useCallback, useEffect, useRef } from "react";
import { effectsPaused, onEffectsPause } from "@/lib/effects-pause";

/*
 * An endless row that drifts on its own and that visitors can move themselves:
 * drag it with the mouse, swipe it on a phone, scroll it sideways on a trackpad, or nudge it with buttons.
 *
 * The track holds the items twice; the offset wraps at the width of one copy, so the loop never ends.
 * The row stops while a mouse is over it, while it is being moved, and while a tile inside has focus.
 * It does no work off screen or in a hidden tab, and it never drifts with "reduce motion" on.
 */

type Options = {
  /** Seconds the row takes to drift through one full copy of its items. */
  secondsPerLoop: number;
};

/** How fast a throw or a nudge slows down (per second). The distance travelled is speed / DECAY. */
const DECAY = 3.5;
/** Pixels the pointer must travel before a press becomes a drag (smaller moves stay clicks and taps). */
const DRAG_THRESHOLD = { mouse: 6, touch: 12 };

export function useLoopTrack({ secondsPerLoop }: Options) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const nudgeRef = useRef<(dir: 1 | -1) => void>(() => {});

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let loop = 0; // width of one copy
    let x = 0; // how far the track is shifted left, 0..loop
    let drift = 0; // current drift speed (px/s), eases towards the wanted speed
    let velocity = 0; // extra speed from a throw or a nudge (px/s)
    let holdUntil = 0; // no drifting before this time (after a wheel, a nudge or a drag)
    let hovering = false;
    let focused = false;
    let onScreen = false;
    let raf = 0;
    let last = 0;
    let holdTimer = 0;
    const pointer = { id: -1, startX: 0, lastX: 0, lastT: 0, moved: false, threshold: DRAG_THRESHOLD.mouse };

    const wrap = (v: number) => (loop > 0 ? ((v % loop) + loop) % loop : 0);
    const apply = () => {
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
    };
    const measure = () => {
      loop = track.scrollWidth / 2;
      x = wrap(x);
      apply();
      kick();
    };

    const frame = (t: number) => {
      raf = 0;
      const dt = Math.max(0, Math.min(0.05, (t - last) / 1000));
      last = t;
      if (pointer.id !== -1 && pointer.moved) return; // the drag moves the track itself
      const want = reduced || hovering || focused || t < holdUntil || loop === 0 ? 0 : loop / secondsPerLoop;
      drift += (want - drift) * Math.min(1, dt * 3);
      if (want === 0 && Math.abs(drift) < 0.5) drift = 0;
      x = wrap(x + (drift + velocity) * dt);
      velocity *= Math.exp(-DECAY * dt);
      if (Math.abs(velocity) < 2) velocity = 0;
      apply();
      // Keep going while something moves; an idle row costs nothing until the next kick().
      if (onScreen && !document.hidden && !effectsPaused() && (drift !== 0 || velocity !== 0 || want !== 0)) {
        raf = requestAnimationFrame(frame);
      }
    };
    const kick = () => {
      if (raf || !onScreen || document.hidden || effectsPaused()) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const hold = (ms: number) => {
      holdUntil = Math.max(holdUntil, performance.now() + ms);
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(kick, ms + 20);
    };

    // ---- dragging (mouse, touch and pen) ----
    let swallowClick = false;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (pointer.id !== -1 && pointer.moved) return; // a second finger during a drag
      pointer.id = e.pointerId;
      pointer.threshold = e.pointerType === "mouse" ? DRAG_THRESHOLD.mouse : DRAG_THRESHOLD.touch;
      pointer.startX = pointer.lastX = e.clientX;
      pointer.lastT = e.timeStamp;
      pointer.moved = false;
      swallowClick = false;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer.id) return;
      // The button was released outside the row before the drag began: forget the press.
      if (e.buttons === 0 && !pointer.moved) {
        pointer.id = -1;
        return;
      }
      const dx = e.clientX - pointer.lastX;
      if (!pointer.moved && Math.abs(e.clientX - pointer.startX) > pointer.threshold) {
        pointer.moved = true;
        velocity = 0;
        drift = 0;
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone; the drag still works without capture.
        }
        viewport.dataset.dragging = "";
      }
      if (pointer.moved) {
        x = wrap(x - dx);
        apply();
        const dt = Math.max(1, e.timeStamp - pointer.lastT);
        velocity = velocity * 0.2 + (-dx / dt) * 1000 * 0.8;
      }
      pointer.lastX = e.clientX;
      pointer.lastT = e.timeStamp;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointer.id) return;
      const wasDrag = pointer.moved;
      pointer.id = -1;
      pointer.moved = false;
      if (!wasDrag) return;
      delete viewport.dataset.dragging;
      // A mouse drag must not also open the tile or follow the link it ended on. (A finger that
      // moved this far never makes a click.) The flag only lives until that click has been handled.
      swallowClick = e.type === "pointerup" && e.pointerType !== "touch";
      window.setTimeout(() => {
        swallowClick = false;
      }, 0);
      // Holding still before letting go means no throw.
      if (e.type !== "pointerup" || e.timeStamp - pointer.lastT > 90) velocity = 0;
      velocity = Math.max(-2500, Math.min(2500, velocity));
      if (reduced) velocity = 0;
      hold(700);
      kick();
    };
    const onClick = (e: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const onDragStart = (e: DragEvent) => e.preventDefault();

    // ---- trackpads and sideways wheels ----
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical: let the page scroll
      e.preventDefault();
      e.stopPropagation();
      velocity = 0;
      x = wrap(x + e.deltaX);
      apply();
      hold(1200);
    };

    // ---- hover and keyboard focus ----
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true;
    };
    const onLeave = (e: PointerEvent) => {
      // A press that leaves the row before it became a drag is not a drag any more.
      if (e.pointerId === pointer.id && !pointer.moved) pointer.id = -1;
      if (e.pointerType !== "mouse") return;
      hovering = false;
      kick();
    };
    const onFocusIn = (e: FocusEvent) => {
      viewport.scrollLeft = 0;
      const el = e.target as HTMLElement;
      // Only keyboard focus counts: a mouse press or tap also focuses the tile, and moving the row
      // then would pull it from under the pointer (and keep the row still after the click).
      if (!el.matches(":focus-visible")) return;
      focused = true;
      drift = 0;
      velocity = 0;
      // Bring a tile reached with Tab into view (only the first copy is in the Tab order).
      const box = viewport.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const pad = Math.min(80, box.width * 0.08);
      if (r.left < box.left + pad || r.right > box.right - pad) {
        const inTrack = r.left - track.getBoundingClientRect().left;
        x = Math.max(0, Math.min(loop - 1, inTrack - pad));
        velocity = 0;
        apply();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      if (viewport.contains(e.relatedTarget as Node | null)) return;
      focused = false;
      kick();
    };
    // The browser may scroll the clipped row to show a focused tile; the offset does that job instead.
    const onScroll = () => {
      if (viewport.scrollLeft !== 0) viewport.scrollLeft = 0;
    };
    const onVisibility = () => {
      if (!document.hidden) kick();
    };

    nudgeRef.current = (dir) => {
      const first = track.firstElementChild as HTMLElement | null;
      const step = first ? first.getBoundingClientRect().width : 200;
      if (reduced) {
        x = wrap(x + dir * step);
        apply();
        return;
      }
      velocity += dir * step * DECAY;
      hold(1400);
      kick();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(track);
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) kick();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    seen.observe(viewport);

    viewport.addEventListener("pointerdown", onDown);
    viewport.addEventListener("pointermove", onMove);
    viewport.addEventListener("pointerup", onUp);
    viewport.addEventListener("pointercancel", onUp);
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("dragstart", onDragStart);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);
    viewport.addEventListener("focusin", onFocusIn);
    viewport.addEventListener("focusout", onFocusOut);
    viewport.addEventListener("scroll", onScroll);
    document.addEventListener("visibilitychange", onVisibility);
    const offPause = onEffectsPause((paused) => {
      if (!paused) return kick();
      cancelAnimationFrame(raf);
      raf = 0;
    });

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(holdTimer);
      sizes.disconnect();
      seen.disconnect();
      viewport.removeEventListener("pointerdown", onDown);
      viewport.removeEventListener("pointermove", onMove);
      viewport.removeEventListener("pointerup", onUp);
      viewport.removeEventListener("pointercancel", onUp);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("dragstart", onDragStart);
      viewport.removeEventListener("wheel", onWheel);
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      viewport.removeEventListener("focusin", onFocusIn);
      viewport.removeEventListener("focusout", onFocusOut);
      viewport.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      offPause();
      nudgeRef.current = () => {};
    };
  }, [secondsPerLoop]);

  const nudge = useCallback((dir: 1 | -1) => nudgeRef.current(dir), []);
  return { viewportRef, trackRef, nudge };
}
