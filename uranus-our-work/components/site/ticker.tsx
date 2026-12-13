"use client";

import { SITE } from "@/lib/site";
import { useLoopTrack } from "@/lib/use-loop-track";

/**
 * What else the agency does, as one slow line of large type. Each service links to its page on the main site.
 * It drifts on its own; visitors can also drag or swipe it.
 */
export function Ticker() {
  const { viewportRef, trackRef } = useLoopTrack({ secondsPerLoop: 70 });
  const items = SITE.services;
  const row = (copy: boolean) =>
    items.map((s) => (
      <li key={`${s.label}${copy ? "-copy" : ""}`} className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
        <a
          href={s.href}
          tabIndex={copy ? -1 : undefined}
          draggable={false}
          className="font-display px-6 text-[clamp(1.9rem,4.2vw,3.6rem)] font-medium text-paper/45 transition-colors duration-300 hover:text-paper md:px-10"
        >
          {s.label}
        </a>
        <span aria-hidden="true" className="size-2.5 rounded-full bg-teal" />
      </li>
    ));
  return (
    <section aria-label="Our services" className="border-y border-line bg-abyss py-8 md:py-12">
      <div ref={viewportRef} className="loop-viewport">
        <ul ref={trackRef} className="loop-track">
          {row(false)}
          {row(true)}
        </ul>
      </div>
    </section>
  );
}
