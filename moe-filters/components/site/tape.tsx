import { Roundel } from "@/components/brand/logo";
import type { Dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function Track({ items, reverse, tone }: { items: string[]; reverse?: boolean; tone: "signal" | "ink" }) {
  const row = [...items, ...items, ...items];
  return (
    <div dir="ltr" className="flex w-max" style={{ ["--marquee-duration" as string]: "48s" }}>
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1}
          className={cn("flex shrink-0 items-center", reverse ? "animate-marquee-rev" : "animate-marquee")}
        >
          {row.map((t, i) => (
            <li key={`${copy}-${i}`} className="flex items-center">
              <span
                dir="auto"
                className={cn(
                  "font-display whitespace-nowrap px-7 text-[clamp(1.6rem,3.2vw,2.8rem)] font-[750]",
                  tone === "signal" ? "text-ink-fg" : "text-outline [-webkit-text-stroke-color:rgb(238_243_234/0.35)]",
                )}
              >
                {t}
              </span>
              <Roundel
                className={cn("size-8 shrink-0 md:size-10", tone === "signal" ? "text-ink-fg" : "text-signal")}
                bg={tone === "signal" ? "var(--signal)" : "var(--ink)"}
              />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** Two crossing bands of type, like tape across the page. */
export function Tape({ d }: { d: Dict }) {
  const rtl = d.dir === "rtl";
  return (
    <section aria-label={d.tape.join(" · ")} className="relative z-10 -my-6 overflow-hidden py-16 md:py-20">
      <div className="-rotate-[1.6deg] scale-[1.04] border-y border-line bg-ink-2 py-4">
        <Track items={d.tape} tone="ink" reverse={!rtl} />
      </div>
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-[2deg] scale-[1.04] bg-signal py-4 shadow-[0_20px_60px_-20px_rgb(242_225_27/0.45)]">
        <Track items={d.tape} tone="signal" reverse={rtl} />
      </div>
    </section>
  );
}
