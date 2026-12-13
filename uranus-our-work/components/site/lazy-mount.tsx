"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Renders its children only once the box comes near the screen. Pair it with a
 * next/dynamic import, so a heavy effect's code is not even downloaded before then.
 */
export function LazyMount({
  children,
  fallback = null,
  rootMargin = "60% 0px",
  className,
  style,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  /** How far ahead of the screen to start, in CSS margin syntax. */
  rootMargin?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, show]);

  return (
    <div ref={ref} className={className} style={style}>
      {show ? children : fallback}
    </div>
  );
}
