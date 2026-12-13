"use client";

import { useEffect } from "react";

const MEDIA = "img, video, canvas, picture, [data-protect]";

/**
 * Makes our work harder to save: no right-click "Save image/video as", no dragging a file out
 * of the page. Long-press saving on phones is switched off in CSS (globals.css, -webkit-touch-callout),
 * and the video player hides its download button (controlsList in the lightbox).
 * Nothing on the web can stop a screen recording, but this removes the one-click ways.
 */
export function MediaGuard() {
  useEffect(() => {
    const block = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(MEDIA)) e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
    };
  }, []);
  return null;
}
