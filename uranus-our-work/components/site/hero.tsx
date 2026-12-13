import { ArrowDown } from "lucide-react";
import { OrbitRing } from "@/components/brand/orbit-ring";
import { HeroPlanet } from "@/components/site/hero-planet";
import { StartProject } from "@/components/site/start-project";

/** Each word can be broken by a thrown rock (see the planet's `shatter`). */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span data-shatter className="inline-block">
        {w.endsWith(".") ? (
          <>
            {w.slice(0, -1)}
            <span className="text-teal">.</span>
          </>
        ) : (
          w
        )}
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative h-[100svh] min-h-[620px] overflow-hidden bg-abyss">
      {/* Stand-in while the planet loads (and if WebGL is missing): a soft planet and the logo's ring. */}
      <div aria-hidden="true" className="absolute inset-0">
        <div
          className="absolute left-1/2 top-[29%] size-[52vmin] -translate-x-1/2 -translate-y-1/2 rounded-full md:landscape:left-[72%] md:landscape:top-1/2 md:landscape:size-[42vmin]"
          style={{
            background:
              "radial-gradient(circle at 34% 32%, rgb(223 247 243 / 0.5), rgb(61 176 170 / 0.32) 42%, rgb(29 111 107 / 0.12) 66%, transparent 71%)",
          }}
        />
        <OrbitRing
          draw
          strokeScale={0.18}
          className="absolute left-1/2 top-[29%] w-[96vmin] -translate-x-1/2 -translate-y-1/2 rotate-[-28deg] text-teal/35 md:landscape:left-[72%] md:landscape:top-1/2 md:landscape:w-[86vmin]"
        />
      </div>

      <HeroPlanet scopeId="hero-copy" />

      {/* The copy covers the same box as the planet, so its words can be hit by a thrown rock. */}
      <div id="hero-copy" className="pointer-events-none absolute inset-0 z-10">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/60 via-35% to-transparent to-60% md:landscape:bg-gradient-to-r md:landscape:from-abyss/85 md:landscape:via-abyss/35 md:landscape:via-40% md:landscape:to-transparent md:landscape:to-65%"
        />
        <div className="container-x relative flex h-full flex-col justify-end pb-[max(3.25rem,7svh)] md:landscape:justify-center md:landscape:pb-0 md:landscape:pt-[var(--nav-h)]">
          <p className="kicker rise">Selected work from Uranus Agency</p>
          <h1
            id="hero-title"
            className="font-display mt-4 max-w-[11ch] text-[clamp(2.8rem,7.2vw,7.2rem)] font-semibold text-paper md:mt-6"
          >
            <span className="focus-in block" style={{ "--d": "0.05s" } as React.CSSProperties}>
              <Words text="Your success" />
            </span>{" "}
            <span className="focus-in block" style={{ "--d": "0.15s" } as React.CSSProperties}>
              <Words text="is our story." />
            </span>
          </h1>
          <p
            className="rise text-pretty mt-5 max-w-[40ch] text-[1.06rem] text-mist md:mt-7 md:text-lg"
            style={{ "--d": "0.3s" } as React.CSSProperties}
          >
            Reels, social posts, AI content, print and websites from our studios in Doha, Valencia and Latakia.
          </p>
          <div className="rise mt-7 flex flex-wrap gap-2.5 sm:gap-3 md:mt-10" style={{ "--d": "0.4s" } as React.CSSProperties}>
            <a href="#work" className="btn btn-paper pointer-events-auto max-sm:px-4 max-sm:text-[0.92rem]">
              Explore our work
              <ArrowDown className="size-4 max-[399px]:hidden" aria-hidden="true" />
            </a>
            <StartProject className="btn btn-ghost pointer-events-auto gap-2 max-sm:px-4 max-sm:text-[0.92rem]" iconClassName="size-[1.2em] text-[#25d366]" />
          </div>
        </div>
      </div>
    </section>
  );
}
