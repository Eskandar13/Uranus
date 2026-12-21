"use client";

import { useEffect } from "react";

/**
 * Pauses CSS animations (spinning graphics, the scrolling tape) inside sections that are out of
 * view, by marking them data-offscreen (see globals.css). They start again about a quarter of a
 * screen before they come into view, so to a visitor they always look like they run. (A full screen
 * of lead kept the tape running under the first screen, and any running animation makes the
 * browser redraw the whole page at the screen's refresh rate.)
 */
export function OffscreenPause() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section, footer"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-offscreen");
          else e.target.setAttribute("data-offscreen", "");
        }
      },
      { rootMargin: "25% 0px 25% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
