import { Contact } from "@/components/site/contact";
import { WhatWeMake } from "@/components/site/what-we-make";
import { Hero } from "@/components/site/hero";
import { Nav } from "@/components/site/nav";
import { ReelStrip } from "@/components/site/reel-strip";
import { Ticker } from "@/components/site/ticker";
import { WorkGallery } from "@/components/site/work-gallery";
import { getCategories, getStripReels, getWorks } from "@/lib/works";

export default function Page() {
  const works = getWorks();
  const categories = getCategories(works);
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ReelStrip reels={getStripReels()} />
        <WhatWeMake categories={categories} />
        <WorkGallery works={works} categories={categories} />
        <Ticker />
      </main>
      <Contact />
    </>
  );
}
