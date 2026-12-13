import { SITE } from "@/lib/site";

/*
 * The shape of a piece of work, and small helpers the browser needs.
 * Kept apart from lib/works.ts so client components can use them without
 * pulling the whole works.json into the page's JavaScript.
 */

export type WorkType = "video" | "image" | "gallery" | "website";

export type Work = {
  id: string;
  title: string;
  category: string;
  subcategory: string;
  type: WorkType;
  /** The full piece: video file or large image (for a website, a large screenshot of it). */
  src: string;
  /** A website's live address. Its card opens this in a new tab. */
  url?: string;
  /** Short muted loop shown on hover (video only). */
  preview?: string;
  /** Still frame or thumbnail for the grid. */
  poster?: string;
  /** Slides of a carousel post or pages of a brochure. */
  images?: string[];
  /** Shape of the piece, such as "9:16", "4:5", "1:1", "3:4" or "16:9". */
  aspect?: string;
  featured?: boolean;
  /** Lower comes first. */
  order?: number;
  tags?: string[];
  /** Stock placeholder. `npm run remove-samples` deletes every entry marked this way. */
  sample?: boolean;
  /** Kept in the file but not shown. */
  hidden?: boolean;
  /** Where a stock sample comes from. */
  credit?: string;
};

/** Files under /media/ can live on another host: see SITE.mediaBase. */
export function media(url: string | undefined): string | undefined {
  if (!url) return url;
  return url.startsWith("/media/") ? SITE.mediaBase + url : url;
}

/** "9:16" → 0.5625 (width / height). */
export function ratio(aspect: string | undefined): number {
  const [w, h] = String(aspect ?? "1:1").split(":").map(Number);
  return w > 0 && h > 0 ? w / h : 1;
}

/**
 * Smaller copies of a stock image for small screens (Unsplash resizes on request).
 * Local media has one size per use, so it gets none.
 */
export function srcSet(url: string | undefined): string | undefined {
  if (!url || !url.startsWith("https://images.unsplash.com/")) return undefined;
  const base = new URL(url);
  const w = Number(base.searchParams.get("w"));
  const h = Number(base.searchParams.get("h"));
  if (!w) return undefined;
  return [360, 540, w]
    .filter((x, i, all) => x <= w && all.indexOf(x) === i)
    .map((x) => {
      const u = new URL(url);
      u.searchParams.set("w", String(x));
      if (h) u.searchParams.set("h", String(Math.round((h * x) / w)));
      return `${u.toString()} ${x}w`;
    })
    .join(", ");
}

/** "https://www.example.com/shop" → "example.com" */
export function hostOf(url: string | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
