"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { Roundel } from "@/components/brand/logo";
import { EASE, Eyebrow, Magnetic, SplitWords } from "@/components/motion/primitives";
import { useLenis } from "@/components/motion/smooth-scroll";
import type { Dict } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const FilterScene = dynamic(() => import("@/components/three/filter-scene"), { ssr: false });

function StaticFilter() {
  return (
    <div className="grid h-full place-items-center">
      <Roundel className="w-[46%] max-w-[420px] text-signal opacity-90" bg="var(--ink)" />
    </div>
  );
}

export function Hero({ d }: { d: Dict }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-28%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const sceneY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.4]);
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > 0.02 && !scrolled) setScrolled(true);
  });

  const toFinder = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById("finder");
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -84, duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={ref} id="top" className="relative isolate min-h-[100svh] overflow-hidden" aria-labelledby="hero-title">
      {/* atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-blueprint absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_68%_42%,black,transparent_75%)] rtl:[mask-image:radial-gradient(ellipse_70%_60%_at_32%_42%,black,transparent_75%)]" />
        <motion.div
          style={{ scale: glowScale }}
          className="absolute end-[-10%] top-[8%] h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(circle,rgb(18_128_74/0.45),transparent_62%)] blur-2xl"
        />
        <div className="absolute end-[14%] top-[30%] h-[30vh] w-[30vh] rounded-full bg-[radial-gradient(circle,rgb(242_225_27/0.16),transparent_65%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />
      </div>

      {/* 3D filter */}
      <motion.div
        style={{ y: sceneY }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
        className="absolute inset-x-0 top-[72px] h-[52svh] sm:h-[58svh] lg:inset-y-0 lg:end-[-4%] lg:start-auto lg:top-0 lg:h-full lg:w-[60%]"
      >
        <FilterScene progress={scrollYProgress} fallback={<StaticFilter />} className="h-full w-full" />
      </motion.div>

      {/* copy */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="container-x relative z-10 flex min-h-[100svh] flex-col justify-end pb-12 pt-[52svh] sm:pb-14 lg:justify-center lg:pb-24 lg:pt-28"
      >
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: EASE }}>
          <Eyebrow>{d.hero.eyebrow}</Eyebrow>
        </motion.div>

        <h1 id="hero-title" className="font-display mt-6 max-w-[15ch] text-[clamp(2.9rem,7vw,7.4rem)] font-[750] text-fg">
          <SplitWords text={d.hero.title1} inView={false} delay={0.25} className="block" />
          <SplitWords text={d.hero.title2} inView={false} delay={0.5} className="block text-signal" />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.85, ease: EASE }}
          className="mt-7 max-w-[34rem] text-pretty text-[1.08rem] leading-relaxed text-fg-muted md:text-[1.2rem]"
        >
          {d.hero.lead}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1, ease: EASE }}
          className="mt-9 flex flex-wrap items-center gap-3"
        >
          <Magnetic>
            <a href="#finder" onClick={toFinder} className="btn btn-signal group ps-6">
              <span className="roll">
                <span>{d.hero.ctaPrimary}</span>
                <span aria-hidden>{d.hero.ctaPrimary}</span>
              </span>
              <span className="btn-icon">
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </span>
            </a>
          </Magnetic>
          <Magnetic>
            <a href={SITE.phoneHref} className="btn btn-ghost">
              <Phone className="size-4" aria-hidden />
              {d.hero.ctaSecondary}
            </a>
          </Magnetic>
        </motion.div>
      </motion.div>

      {/* spec strip: in the flow under the buttons on phones and tablets, pinned to the bottom on desktop */}
      <div className="relative z-10 lg:absolute lg:inset-x-0 lg:bottom-0">
        <div className="container-x">
          <motion.dl
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 1.15 } } }}
            className="grid grid-cols-2 border-t border-line md:grid-cols-4"
          >
            {d.hero.specs.map((s, i) => (
              <motion.div
                key={s.k}
                variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
                className={[
                  "border-line py-5 pe-4 md:py-6",
                  i % 2 === 1 ? "border-s ps-4 md:ps-6" : "",
                  i > 1 ? "border-t md:border-t-0" : "",
                  i === 2 ? "md:border-s md:ps-6" : "",
                ].join(" ")}
              >
                <dt className="eyebrow text-fg-dim">{s.k}</dt>
                <dd className="mt-1.5 text-[0.95rem] font-medium text-fg md:text-base">{s.v}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
      </div>

      {/* scroll cue: a few sweeps, then still; it fades away once the visitor scrolls */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: scrolled ? 0 : 1 }}
        transition={{ delay: scrolled ? 0 : 1.6, duration: 0.5 }}
        className="pointer-events-none absolute bottom-28 end-[var(--gutter)] z-10 hidden flex-col items-center gap-3 lg:flex"
      >
        <span className="eyebrow text-fg-dim [writing-mode:vertical-rl]">{d.hero.scroll}</span>
        <span className="relative h-14 w-px overflow-hidden bg-line-strong">
          {!scrolled && (
            <motion.span
              className="absolute inset-x-0 top-0 h-5 bg-signal"
              initial={{ y: "-100%" }}
              animate={reduce ? undefined : { y: ["-100%", "300%"] }}
              transition={{ duration: 1.8, repeat: 4, ease: "easeInOut", delay: 1.6 }}
            />
          )}
        </span>
        <ArrowDown className="size-3.5 text-fg-dim" />
      </motion.div>
    </section>
  );
}
