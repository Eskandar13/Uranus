"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Reveal } from "@/components/motion/primitives";
import { useLenis } from "@/components/motion/smooth-scroll";
import { Coverflow } from "@/components/site/coverflow";
import { Lightbox } from "@/components/site/lightbox";
import { WorkCard } from "@/components/site/work-card";
import { ratio, type Work } from "@/lib/work-shape";
import type { CategoryWithCounts } from "@/lib/works";
import { NAVIGATE_EVENT, clearWorkHash, readFilter, workFromHash, writeFilter, type NavigateDetail } from "@/lib/work-nav";
import { cn } from "@/lib/utils";

const PAGE = 12;
const ALL = "all";

type Open = { id: string; pushed: boolean };

/** Spreads pieces over columns, each into the shortest one, so mixed shapes pack without gaps. */
function masonry(items: Work[], cols: number) {
  const out = Array.from({ length: cols }, () => ({ h: 0, items: [] as { w: Work; i: number }[] }));
  items.forEach((w, i) => {
    let col = out[0];
    for (const c of out) if (c.h < col.h - 0.001) col = c;
    col.items.push({ w, i });
    // The caption under each card adds about a fifth of its width; a website's browser bar a little more.
    col.h += 1 / ratio(w.aspect) + 0.2 + (w.type === "website" ? 0.1 : 0);
  });
  return out;
}

/** "All" takes turns between categories, so the first rows show every format, not twelve reels. */
function interleave(works: Work[]) {
  const groups = new Map<string, Work[]>();
  for (const w of works) groups.set(w.category, [...(groups.get(w.category) ?? []), w]);
  const lists = [...groups.values()];
  const out: Work[] = [];
  for (let i = 0; out.length < works.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

export function WorkGallery({ works, categories }: { works: Work[]; categories: CategoryWithCounts[] }) {
  const [cat, setCat] = useState(ALL);
  const [sub, setSub] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<Open | null>(null);
  const [cols, setCols] = useState(4);
  const [width, setWidth] = useState(0);
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const tabBar = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const subTitle = useCallback(
    (w: Work) => byId.get(w.category)?.subcategories.find((s) => s.id === w.subcategory)?.title ?? "",
    [byId],
  );
  const fullLabel = useCallback((w: Work) => [byId.get(w.category)?.title, subTitle(w)].filter(Boolean).join(", "), [byId, subTitle]);

  const filtered = useMemo(
    () => (cat === ALL ? interleave(works) : works.filter((w) => w.category === cat && (!sub || w.subcategory === sub))),
    [works, cat, sub],
  );
  const shown = filtered.slice(0, limit);
  const active = cat === ALL ? null : byId.get(cat) ?? null;
  const layout = active?.layout ?? "mixed";

  const scrollToGallery = useCallback(() => {
    const el = section.current;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -8 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [lenis]);

  /** Show a category (and sub-category), keeping the address in step so it can be shared. */
  const apply = useCallback(
    (c: string | null, s: string | null) => {
      const nextCat = c && byId.has(c) ? c : ALL;
      const nextSub = nextCat !== ALL && s && byId.get(nextCat)!.subcategories.some((x) => x.id === s) ? s : null;
      setCat(nextCat);
      setSub(nextSub);
      setLimit(PAGE);
      writeFilter(nextCat === ALL ? null : nextCat, nextSub);
    },
    [byId],
  );

  // Links from the address: ?c=&s= picks the filter, #w= opens a piece.
  useEffect(() => {
    const f = readFilter();
    if (f.category) {
      apply(f.category, f.subcategory);
      if (!workFromHash()) window.setTimeout(scrollToGallery, 350);
    }
    const id = workFromHash();
    if (id && works.some((w) => w.id === id)) setOpen({ id, pushed: false });
    // Run once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onHash = () => {
      const id = workFromHash();
      setOpen(id && works.some((w) => w.id === id) ? { id, pushed: true } : null);
    };
    const onNavigate = (e: Event) => {
      const d = (e as CustomEvent<NavigateDetail>).detail;
      apply(d.category, d.subcategory ?? null);
      scrollToGallery();
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener(NAVIGATE_EVENT, onNavigate);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener(NAVIGATE_EVENT, onNavigate);
    };
  }, [apply, scrollToGallery, works]);

  // Column count follows the grid's own width.
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // On narrow screens the tab bar scrolls sideways: keep the chosen tab in view.
  useEffect(() => {
    const bar = tabBar.current;
    const tab = bar?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!bar || !tab || bar.scrollWidth <= bar.clientWidth) return;
    const left = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    bar.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [cat]);
  useEffect(() => {
    if (!width) return;
    if (layout === "web") setCols(width < 560 ? 1 : width < 980 ? 2 : 3);
    else setCols(width < 560 ? 2 : width < 920 ? 3 : layout === "reel" ? 5 : 4);
  }, [width, layout]);

  // The lightbox moves through what is on screen; a piece opened from elsewhere moves through its category.
  const openWork = open ? works.find((w) => w.id === open.id) : undefined;
  const navList = openWork ? (filtered.some((w) => w.id === openWork.id) ? filtered : works.filter((w) => w.category === openWork.category)) : [];
  const navIndex = openWork ? navList.findIndex((w) => w.id === openWork.id) : -1;

  const openById = (id: string) => {
    window.location.hash = `w=${encodeURIComponent(id)}`;
  };
  const closeLightbox = () => {
    const pushed = open?.pushed;
    setOpen(null);
    if (pushed) history.back();
    else clearWorkHash();
  };
  const moveLightbox = (i: number) => {
    const w = navList[i];
    if (!w || !open) return;
    setOpen({ ...open, id: w.id });
    history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}#w=${encodeURIComponent(w.id)}`);
  };

  const tabs = [{ id: ALL, title: "All", count: works.length }, ...categories.map((c) => ({ id: c.id, title: c.title, count: c.count }))];
  const columns = masonry(shown, cols);
  const hasSamples = works.some((w) => w.sample);

  return (
    <section id="work" ref={section} aria-labelledby="work-title" className="relative bg-abyss pb-24 pt-20 md:pb-32 md:pt-28">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <p className="kicker">Our work</p>
            <h2 id="work-title" className="font-display mt-4 text-[clamp(2.4rem,5vw,4.6rem)] font-semibold">
              Work we&rsquo;re proud of.
            </h2>
          </div>
          <p className="max-w-[34ch] text-mist">
            {works.length} pieces across {categories.length} categories. Pick a category, then a type.
          </p>
        </Reveal>
        {hasSamples && (
          <p className="mt-5 text-[0.9rem] text-haze">Stock placeholders are shown while we add our own work.</p>
        )}
      </div>

      {/* Category tabs stay in reach while scrolling the grid. */}
      <div className="sticky top-[calc(var(--nav-h)+14px)] z-30 mt-10">
        <div className="container-x">
          <div ref={tabBar} className="glass no-scrollbar relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
            {tabs.map((t) => {
              const on = t.id === cat;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => apply(t.id, null)}
                  className={cn(
                    "relative shrink-0 rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors",
                    on ? "text-abyss" : "text-mist hover:text-paper",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="work-tab"
                      className="absolute inset-0 rounded-full bg-paper"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.55 }}
                    />
                  )}
                  <span className="relative">
                    {t.title}
                    <span className={cn("ml-1.5 text-[0.8rem] tabular-nums", on ? "text-abyss/60" : "text-haze")}>{t.count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container-x">
        {active && active.subcategories.length > 1 && (
          <div className="no-scrollbar -mx-[var(--gutter)] mt-5 flex gap-2 overflow-x-auto px-[var(--gutter)]" aria-label={`${active.title} by type`}>
            {[{ id: null as string | null, title: `All ${active.title.toLowerCase()}`, count: active.count }, ...active.subcategories].map((s) => {
              const on = s.id === sub;
              return (
                <button
                  key={s.id ?? "all"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => apply(active.id, s.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-3.5 py-1.5 text-[0.9rem] transition-colors",
                    on ? "border-teal bg-teal/15 text-ice" : "border-line-strong text-mist hover:border-teal/60 hover:text-paper",
                  )}
                >
                  {s.title}
                  <span className={cn("ml-1.5 tabular-nums", on ? "text-ice/75" : "text-haze")}>{s.count}</span>
                </button>
              );
            })}
          </div>
        )}

        <div ref={grid} className="mt-10">
          {layout === "print" ? (
            <Coverflow key={`${cat}-${sub}`} works={filtered} label={(w) => subTitle(w)} onOpen={openById} />
          ) : (
            <div key={`${cat}-${sub}`} className="flex items-start gap-3 sm:gap-5 lg:gap-6">
              {columns.map((col, c) => (
                <div key={c} className="flex min-w-0 flex-1 flex-col gap-6 sm:gap-8">
                  {col.items.map(({ w, i }) => (
                    <WorkCard
                      key={w.id}
                      work={w}
                      label={cat === ALL ? fullLabel(w) : subTitle(w)}
                      onOpen={openById}
                      delay={Math.min(i % PAGE, 10) * 0.045}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {layout !== "print" && filtered.length > limit && (
          <div className="mt-14 flex justify-center">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-ghost">
              Show more
              <span className="tabular-nums text-haze">{filtered.length - limit} left</span>
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {openWork && navIndex >= 0 && (
          <Lightbox key="lightbox" list={navList} index={navIndex} label={fullLabel} onIndex={moveLightbox} onClose={closeLightbox} />
        )}
      </AnimatePresence>
    </section>
  );
}
