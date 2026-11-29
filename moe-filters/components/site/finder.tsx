"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Check, ChevronDown, ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { Eyebrow, Magnetic, Reveal, SplitWords } from "@/components/motion/primitives";
import type { Dict, FilterKey } from "@/lib/i18n";
import { SITE, waLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const MAKES = [
  "Kia",
  "Hyundai",
  "Toyota",
  "Nissan",
  "Mitsubishi",
  "Mazda",
  "Honda",
  "Suzuki",
  "Chevrolet",
  "Mercedes-Benz",
  "BMW",
  "Volkswagen",
  "Audi",
  "Skoda",
  "Opel",
  "Peugeot",
  "Renault",
  "Citroën",
  "Chery",
  "Geely",
  "Saipa",
  "Iran Khodro",
];

const thisYear = 2026;
const YEARS = Array.from({ length: thisYear - 1989 }, (_, i) => String(thisYear - i));

const field =
  "peer w-full appearance-none rounded-2xl border border-line-strong bg-ink/60 px-4 pb-2.5 pt-7 text-base text-fg outline-none transition-colors placeholder:text-fg-dim focus:border-signal focus:bg-ink";
const label = "pointer-events-none absolute start-4 top-2.5 text-xs font-medium text-fg-muted";

export function Finder({ d }: { d: Dict }) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [engine, setEngine] = useState("");
  const [needs, setNeeds] = useState<FilterKey[]>(["oil"]);
  const keys = Object.keys(d.finder.filterNames) as FilterKey[];

  const message = useMemo(() => {
    const car = [make, model, year, engine].filter(Boolean).join(" ") || "-";
    const list = needs.map((k) => d.finder.filterNames[k]).join(", ") || "-";
    return d.finder.message.replace("{needs}", list).replace("{car}", car);
  }, [make, model, year, engine, needs, d]);

  const step = !make && !model ? 0 : needs.length === 0 ? 1 : 2;
  const ready = Boolean(make && model);

  const toggle = (k: FilterKey) => setNeeds((n) => (n.includes(k) ? n.filter((x) => x !== k) : [...n, k]));

  return (
    <section id="finder" className="relative py-24 md:py-36" aria-labelledby="finder-title">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[32px] border border-line bg-forest md:rounded-[44px]">
          <div className="bg-blueprint absolute inset-0 opacity-60" />
          <div className="absolute -start-40 -top-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(242_225_27/0.14),transparent_65%)]" />

          <div className="relative grid gap-12 p-6 sm:p-10 md:p-14 lg:grid-cols-12 lg:gap-16">
            <div className="flex flex-col lg:col-span-5">
              <Eyebrow>{d.finder.eyebrow}</Eyebrow>
              <SplitWords as="h2" text={d.finder.title} className="font-display mt-5 block text-[clamp(2.3rem,4.4vw,4.2rem)] font-[750]" />
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-[40ch] text-lg text-fg-muted">{d.finder.lead}</p>
              </Reveal>

              <ol className="mt-10 grid gap-3">
                {d.finder.steps.map((s, i) => (
                  <li key={s} className="flex items-center gap-4">
                    <span
                      className={cn(
                        "grid size-9 place-items-center rounded-full border font-mono text-xs transition-all duration-500",
                        i < step ? "border-signal bg-signal text-ink-fg" : i === step ? "border-signal text-signal" : "border-line-strong text-fg-dim",
                      )}
                    >
                      {i < step ? <Check className="size-4" /> : `0${i + 1}`}
                    </span>
                    <span className={cn("font-medium transition-colors", i <= step ? "text-fg" : "text-fg-dim")}>{s}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-auto pt-10">
                <p className="text-sm text-fg-muted">{d.finder.catalogNote}</p>
                <a
                  href={SITE.catalog}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-2 font-semibold text-fg underline decoration-signal decoration-2 underline-offset-[6px] transition-colors hover:text-signal"
                >
                  {d.finder.catalog} <ExternalLink className="size-4" aria-hidden />
                </a>
              </div>
            </div>

            <form
              className="grid content-start gap-4 lg:col-span-7"
              onSubmit={(e) => {
                e.preventDefault();
                window.open(waLink(message), "_blank", "noopener,noreferrer");
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="relative">
                  <select id="make" value={make} onChange={(e) => setMake(e.target.value)} className={cn(field, "pe-10")} required>
                    <option value="" disabled>
                      {d.finder.choose}
                    </option>
                    {MAKES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                    <option value={d.finder.other}>{d.finder.other}</option>
                  </select>
                  <label htmlFor="make" className={label}>
                    {d.finder.make}
                  </label>
                  <ChevronDown className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
                </div>
                <div className="relative">
                  <input id="model" value={model} onChange={(e) => setModel(e.target.value)} placeholder={d.finder.modelPh} className={field} required autoComplete="off" />
                  <label htmlFor="model" className={label}>
                    {d.finder.model}
                  </label>
                </div>
                <div className="relative">
                  <select id="year" value={year} onChange={(e) => setYear(e.target.value)} className={cn(field, "pe-10")}>
                    <option value="">{d.finder.choose}</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="year" className={label}>
                    {d.finder.year}
                  </label>
                  <ChevronDown className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
                </div>
                <div className="relative">
                  <input id="engine" value={engine} onChange={(e) => setEngine(e.target.value)} placeholder={d.finder.enginePh} className={field} autoComplete="off" />
                  <label htmlFor="engine" className={label}>
                    {d.finder.engine}
                  </label>
                </div>
              </div>

              <fieldset className="mt-2">
                <legend className="mb-3 text-sm font-medium text-fg-muted">{d.finder.needs}</legend>
                <div className="flex flex-wrap gap-2">
                  {keys.map((k) => {
                    const on = needs.includes(k);
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(k)}
                        className={cn(
                          "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all duration-300",
                          on ? "border-signal bg-signal text-ink-fg" : "border-line-strong text-fg-muted hover:border-fg/40 hover:text-fg",
                        )}
                      >
                        <motion.span initial={false} animate={{ width: on ? 16 : 0, opacity: on ? 1 : 0 }} className="inline-flex overflow-hidden">
                          <Check className="size-4 shrink-0" />
                        </motion.span>
                        {d.finder.filterNames[k]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-4 rounded-2xl border border-dashed border-line-strong bg-ink/40 p-4">
                <p className="eyebrow mb-2 text-fg-dim">WhatsApp · {SITE.phoneDisplay}</p>
                <p className="whitespace-pre-line text-[0.95rem] text-fg-muted" dir="auto">
                  {message}
                </p>
              </div>

              <div className="mt-2">
                <Magnetic>
                  <button type="submit" disabled={!ready} aria-label={d.finder.submit} className="btn btn-signal group ps-6 disabled:cursor-not-allowed disabled:opacity-50">
                    <span className="roll">
                      <span>{d.finder.submit}</span>
                      <span aria-hidden>{d.finder.submit}</span>
                    </span>
                    <span className="btn-icon">
                      <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                    </span>
                  </button>
                </Magnetic>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
