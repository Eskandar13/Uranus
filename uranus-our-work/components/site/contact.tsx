import { Mail } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Magnetic } from "@/components/motion/primitives";
import { ContactAether } from "@/components/site/contact-aether";
import { StartProject } from "@/components/site/start-project";
import { SITE } from "@/lib/site";

export function Contact() {
  const year = new Date().getFullYear();
  return (
    <section id="contact" data-aether-area aria-labelledby="contact-title" className="relative overflow-hidden bg-deep">
      <ContactAether />
      {/* Keeps the network quiet behind the words and fades it out at the edges. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 30% 45%, rgb(10 31 35 / 0.82), rgb(10 31 35 / 0.35) 70%, transparent), linear-gradient(to bottom, var(--abyss), transparent 18%, transparent 75%, var(--abyss))",
        }}
      />

      <div className="container-x relative z-10 pb-24 pt-28 md:pb-36 md:pt-40">
        <p className="kicker">Start a project</p>
        <h2 id="contact-title" className="font-display mt-5 max-w-[12ch] text-[clamp(2.8rem,7.4vw,7.4rem)] font-semibold">
          Let&rsquo;s make your next piece<span className="text-coral">.</span>
        </h2>
        <p className="text-pretty mt-7 max-w-[44ch] text-lg text-mist">
          Tell us about your brand and what you need. We&rsquo;ll come back with ideas, timing and a quote.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Magnetic>
            <StartProject className="btn btn-coral h-14 gap-2.5 px-7 text-[1.02rem]" iconClassName="size-5" />
          </Magnetic>
          <a
            href={`mailto:${SITE.email}`}
            className="flex items-center gap-2.5 text-[1.05rem] font-medium text-paper underline-offset-4 hover:text-ice hover:underline"
          >
            <Mail className="size-5 text-teal" aria-hidden="true" />
            {SITE.email}
          </a>
        </div>

        <dl className="mt-16 grid max-w-2xl grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-3">
          {SITE.offices.map((o) => (
            <div key={o.city}>
              <dt className="text-[0.9rem] text-haze">{o.country}</dt>
              <dd className="font-display mt-1 text-2xl font-medium">{o.city}</dd>
            </div>
          ))}
        </dl>
      </div>

      <footer className="relative z-10 border-t border-line">
        <div className="container-x flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
          <a href="#top" aria-label="Uranus, back to the top" className="self-start rounded-full">
            <Logo className="h-12 w-auto text-paper" />
          </a>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {SITE.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener" className="text-[0.95rem] text-mist transition-colors hover:text-paper">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={SITE.main} className="text-[0.95rem] text-mist transition-colors hover:text-paper">
                uranus-agency.com
              </a>
            </li>
          </ul>
          <p className="text-[0.88rem] text-haze">&copy; {year} Uranus Agency</p>
        </div>
      </footer>
    </section>
  );
}
