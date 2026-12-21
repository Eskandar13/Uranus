"use client";

import { useEffect } from "react";

/**
 * Pauses CSS animations (spinning graphics, the scrolling tape, pulsing dots) inside sections that
 * are more than about one screen away, by marking them data-offscreen (see globals.css). They start
 * again a full screen before they come into view, so to a visitor they always look like they spin.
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
      { rootMargin: "100% 0px 100% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
