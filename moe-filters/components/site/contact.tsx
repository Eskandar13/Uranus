"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { useRef } from "react";
import { Logo, Roundel } from "@/components/brand/logo";
import { Eyebrow, Magnetic, Reveal, SplitWords } from "@/components/motion/primitives";
import { useLenis } from "@/components/motion/smooth-scroll";
import type { Dict } from "@/lib/i18n";
import { PHOTO_CREDITS, SITE, waLink } from "@/lib/site";

function PhoneNumber() {
  // each digit rolls on hover, staggered
  return (
    <a href={SITE.phoneHref} dir="ltr" className="group inline-flex flex-wrap font-display text-[clamp(2.4rem,7.4vw,7.2rem)] font-[650] !tracking-[-0.04em] text-fg">
      {SITE.phoneDisplay.split("").map((ch, i) => (
        <span key={i} className="relative inline-block overflow-hidden leading-[1.05]">
          <span
            className="inline-block transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:-translate-y-full"
            style={{ transitionDelay: `${i * 18}ms` }}
          >
            {ch === " " ? " " : ch}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 inline-block translate-y-full text-signal transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:translate-y-0"
            style={{ transitionDelay: `${i * 18}ms` }}
          >
            {ch === " " ? " " : ch}
          </span>
        </span>
      ))}
    </a>
  );
}

export function Contact({ d }: { d: Dict }) {
  return (
    <section id="contact" className="relative overflow-hidden py-24 md:py-36" aria-labelledby="contact-title">
      <Roundel
        className="pointer-events-none absolute -end-[12vw] top-10 w-[46vw] max-w-[640px] animate-spin-slow text-forest opacity-60"
        bg="var(--ink)"
      />
      <div className="container-x relative">
        <Eyebrow>{d.contact.eyebrow}</Eyebrow>
        <SplitWords as="h2" text={d.contact.title} className="font-display mt-5 block max-w-[16ch] text-[clamp(2.6rem,6vw,6rem)] font-[750]" />

        <Reveal delay={0.1} className="mt-12 md:mt-16">
          <p className="eyebrow mb-3 text-fg-dim">{d.contact.supportLabel}</p>
          <PhoneNumber />
        </Reveal>

        <Reveal delay={0.15} className="mt-10 flex flex-wrap gap-3">
          <Magnetic>
            <a href={SITE.phoneHref} className="btn btn-signal group ps-6">
              <Phone className="size-4" aria-hidden />
              <span className="roll">
                <span>{d.contact.call}</span>
                <span aria-hidden>{d.contact.call}</span>
              </span>
            </a>
          </Magnetic>
          <Magnetic>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <MessageCircle className="size-4" aria-hidden />
              {d.contact.whatsapp}
            </a>
          </Magnetic>
        </Reveal>

        <div className="mt-16 grid gap-4 border-t border-line pt-10 md:grid-cols-3">
          <Reveal>
            <p className="eyebrow text-fg-dim">{d.contact.addressLabel}</p>
            <p className="mt-2 text-lg text-fg">{d.contact.address}</p>
            <a href={SITE.maps} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-signal hover:underline">
              <MapPin className="size-4" aria-hidden /> {d.contact.maps}
            </a>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="eyebrow text-fg-dim">{d.contact.supportLabel}</p>
            <a href={SITE.phoneHref} className="mt-2 block text-lg text-fg hover:text-signal" dir="ltr">
              {SITE.phoneDisplay}
            </a>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-fg-dim">{d.contact.hoursLabel}</p>
            <p className="mt-2 text-lg text-fg">{d.contact.hours}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer({ d }: { d: Dict }) {
  const ref = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? "0%" : "40%", "0%"]);
  const clip = useTransform(scrollYProgress, [0.2, 1], ["inset(0 0 100% 0)", "inset(0 0 0% 0)"]);

  const top = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.8 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-line bg-ink-2 pt-16 md:pt-20">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="w-[180px]" bg="var(--ink-2)" />
          <p className="mt-6 max-w-[34ch] text-fg-muted">{d.footer.tagline}</p>
          <p className="mt-2 text-sm text-fg-dim">{d.footer.trademark}</p>
        </div>
        <nav className="md:col-span-3" aria-label={d.footer.sections}>
          <p className="eyebrow text-fg-dim">{d.footer.sections}</p>
          <ul className="mt-4 grid gap-2">
            {d.nav.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="group inline-flex items-center gap-2 text-fg-muted transition-colors hover:text-fg">
                  <span className="h-px w-0 bg-signal transition-all duration-500 group-hover:w-4" />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="eyebrow text-fg-dim">{d.footer.reach}</p>
          <ul className="mt-4 grid gap-2 text-fg-muted">
            <li>
              <a href={SITE.phoneHref} className="hover:text-fg" dir="ltr">
                {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-fg">
                WhatsApp <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
              </a>
            </li>
            <li>{d.contact.address}</li>
            <li>
              <a href={d.nav.langHref} className="font-semibold text-signal hover:underline" lang={d.locale === "en" ? "ar" : "en"}>
                {d.nav.langName}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-x mt-14">
        <details className="group border-y border-line py-4 text-sm text-fg-dim">
          <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-fg-muted">
            {d.footer.creditsTitle}
            <span className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3">{d.footer.creditsIntro}</p>
          <ul className="mt-2 grid gap-1" dir="ltr">
            {PHOTO_CREDITS.map((c) => (
              <li key={c.name}>
                {c.name} · Photo by {c.author} · {c.license} · edited
              </li>
            ))}
          </ul>
        </details>
        <div className="flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-fg-dim">
          <span>{d.footer.rights}</span>
          <button type="button" onClick={top} className="inline-flex items-center gap-2 font-medium text-fg-muted hover:text-signal">
            {d.footer.top} <ArrowUp className="size-4" />
          </button>
        </div>
      </div>

      {/* giant wordmark */}
      <motion.div style={{ y, clipPath: clip }} aria-hidden dir="ltr" className="pointer-events-none select-none">
        <div className="font-display whitespace-nowrap text-center text-[13.6vw] font-[850] !leading-[0.8] pb-[1vw] !tracking-[-0.05em] text-signal">
          MOE FILTERS
        </div>
      </motion.div>
    </footer>
  );
}
