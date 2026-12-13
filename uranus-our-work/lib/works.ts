import raw from "@/content/works.json";
import { CATEGORIES, type Category } from "@/content/categories";
import { media, ratio, type Work } from "@/lib/work-shape";

export { media, ratio, type Work, type WorkType } from "@/lib/work-shape";

/*
 * The one place the page reads work from. content/works.json holds the entries; this file
 * checks them, fills in defaults and sorts them. A dashboard later only needs to write the same JSON.
 */

export type CategoryWithCounts = Omit<Category, "subcategories"> & {
  count: number;
  subcategories: (Category["subcategories"][number] & { count: number })[];
};

const DEFAULT_ASPECT: Record<string, string> = { reel: "9:16", post: "4:5", print: "3:4", web: "16:10", mixed: "1:1" };

function load(): Work[] {
  const known = new Map(CATEGORIES.map((c) => [c.id, c]));
  const list = (raw as Work[]).filter((w) => {
    if (w.hidden) return false;
    const cat = known.get(w.category);
    if (!cat) {
      console.warn(`[works] "${w.id}" has an unknown category "${w.category}" and is skipped.`);
      return false;
    }
    if (!cat.subcategories.some((s) => s.id === w.subcategory)) {
      console.warn(`[works] "${w.id}" has an unknown sub-category "${w.subcategory}" and is skipped.`);
      return false;
    }
    if (w.type === "website" && !w.url) {
      console.warn(`[works] "${w.id}" is a website without a "url" and is skipped.`);
      return false;
    }
    return true;
  });
  return list
    .map((w, i) => ({
      ...w,
      aspect: w.aspect ?? DEFAULT_ASPECT[known.get(w.category)!.layout],
      src: media(w.src)!,
      preview: media(w.preview),
      poster: media(w.poster ?? (w.type === "image" || w.type === "website" ? w.src : w.images?.[0])),
      images: w.images?.map((u) => media(u)!),
      order: w.order ?? 1000 + i,
    }))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.order! - b.order!);
}

const WORKS = load();

export function getWorks(): Work[] {
  return WORKS;
}

/** Categories and sub-categories that have work, with their counts. Empty ones are left out. */
export function getCategories(works: Work[] = WORKS): CategoryWithCounts[] {
  return CATEGORIES.map((c) => {
    const inCat = works.filter((w) => w.category === c.id);
    return {
      ...c,
      count: inCat.length,
      subcategories: c.subcategories
        .map((s) => ({ ...s, count: inCat.filter((w) => w.subcategory === s.id).length }))
        .filter((s) => s.count > 0),
    };
  }).filter((c) => c.count > 0);
}

/** Reels for the strip under the hero: featured ones first, at most `max`. */
export function getStripReels(max = 12): Work[] {
  return WORKS.filter((w) => w.type === "video" && ratio(w.aspect) < 0.7).slice(0, max);
}
