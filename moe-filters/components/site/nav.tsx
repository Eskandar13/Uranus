"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { useLenis } from "@/components/motion/smooth-scroll";
import { EASE } from "@/components/motion/primitives";
import type { Dict } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Nav({ d }: { d: Dict }) {
  const { scrollY } = useScroll();
  const lenis = useLenis();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 480 && y > prev + 2 && !open);
    if (y < prev - 2) setHidden(false);
  });

  // highlight the section in view
  useEffect(() => {
    const ids = ["top", ...d.nav.links.map((l) => l.href.slice(1))];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id === "top" ? null : `#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [d.nav.links]);

  // lock scroll behind the mobile menu
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open, lenis]);

  const go = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    setOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -84, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE, delay: hidden ? 0 : 0.15 }}
        className="fixed inset-x-0 top-0 z-50 pt-3 md:pt-4"
      >
        <div className="container-x">
          <nav
            aria-label="Main"
            className={cn(
              "flex h-[60px] items-center justify-between gap-4 rounded-full border ps-5 pe-2 transition-[background-color,border-color,box-shadow] duration-500",
              scrolled || open
                ? "border-line-strong bg-ink/70 shadow-[0_10px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-xl"
                : "border-transparent bg-transparent",
            )}
          >
            <a href={d.locale === "en" ? "/" : "/ar/"} className="shrink-0" aria-label="Moe Filters">
              <Logo className="w-[118px] md:w-[132px]" />
            </a>

            <ul className="hidden items-center lg:flex" onPointerLeave={() => setHover(null)}>
              {d.nav.links.map((l) => {
                const on = hover ? hover === l.href : active === l.href;
                return (
                  <li key={l.href} className="relative">
                    <a
                      href={l.href}
                      onClick={go(l.href)}
                      onPointerEnter={() => setHover(l.href)}
                      className={cn(
                        "relative z-10 block px-4 py-2 text-[0.94rem] font-medium transition-colors duration-300",
                        on ? "text-ink-fg" : "text-fg-muted hover:text-fg",
                      )}
                    >
                      {l.label}
                    </a>
                    {on && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-signal"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <a
                href={d.nav.langHref}
                aria-label={d.nav.langLabel}
                lang={d.locale === "en" ? "ar" : "en"}
                className="grid h-11 min-w-11 place-items-center rounded-full border border-line-strong px-3 text-sm font-semibold text-fg transition-colors hover:border-signal hover:text-signal"
              >
                {d.nav.langName}
              </a>
              <a href={SITE.phoneHref} className="btn btn-signal group hidden h-11 ps-4 pe-5 text-sm sm:inline-flex">
                <Phone className="size-4" aria-hidden />
                <span className="roll">
                  <span>{d.nav.call}</span>
                  <span aria-hidden>{d.nav.call}</span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? d.nav.close : d.nav.menu}
                className="grid size-11 place-items-center rounded-full bg-fg text-ink lg:hidden"
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: `circle(0% at ${d.dir === "rtl" ? "8%" : "92%"} 40px)` }}
            animate={{ clipPath: `circle(150% at ${d.dir === "rtl" ? "8%" : "92%"} 40px)` }}
            exit={{ clipPath: `circle(0% at ${d.dir === "rtl" ? "8%" : "92%"} 40px)` }}
            transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-forest bg-blueprint pt-28 lg:hidden"
          >
            <ul className="container-x flex flex-col gap-1">
              {d.nav.links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE }}
                >
                  <a
                    href={l.href}
                    onClick={go(l.href)}
                    className="font-display flex items-baseline gap-4 border-b border-line py-4 text-[2.4rem] text-fg"
                  >
                    <span className="font-mono text-xs text-signal">0{i + 1}</span>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="container-x mt-auto flex flex-col gap-3 pb-10"
            >
              <a href={SITE.phoneHref} className="btn btn-signal w-full">
                <Phone className="size-4" aria-hidden /> {d.nav.call}
              </a>
              <p className="text-center font-mono text-sm text-fg-muted" dir="ltr">
                {SITE.phoneDisplay}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
