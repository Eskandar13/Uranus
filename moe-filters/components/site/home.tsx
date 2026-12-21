import { OffscreenPause } from "@/components/motion/offscreen-pause";
import { About } from "@/components/site/about";
import { Contact, Footer } from "@/components/site/contact";
import { Finder } from "@/components/site/finder";
import { Hero } from "@/components/site/hero";
import { Lab } from "@/components/site/lab";
import { Nav } from "@/components/site/nav";
import { Numbers } from "@/components/site/numbers";
import { Range } from "@/components/site/range";
import { Tape } from "@/components/site/tape";
import { Team } from "@/components/site/team";
import { Why } from "@/components/site/why";
import { getDict, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export function Home({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    name: SITE.name,
    url: locale === "en" ? SITE.url : `${SITE.url}/ar/`,
    telephone: "+963933744233",
    description: d.meta.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Baghdad Street",
      addressLocality: "Latakia",
      addressCountry: "SY",
    },
    brand: { "@type": "Brand", name: "MANN-FILTER" },
  };
  return (
    <>
      <a
        href="#main"
        className="fixed start-4 top-4 z-[70] -translate-y-24 rounded-full bg-signal px-4 py-2 font-semibold text-ink-fg transition-transform focus:translate-y-0"
      >
        {d.skip}
      </a>
      <Nav d={d} />
      <main id="main">
        <Hero d={d} />
        <Tape d={d} />
        <Range d={d} />
        <Lab d={d} />
        <Why d={d} />
        <Numbers d={d} />
        <div className="relative z-10 -mt-10 rounded-t-[40px] bg-ink md:-mt-16 md:rounded-t-[64px]">
          <About d={d} />
          <Finder d={d} />
          <Team d={d} />
          <Contact d={d} />
        </div>
      </main>
      <Footer d={d} />
      <OffscreenPause />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
