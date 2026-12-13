import type { WarpCardDetail } from "@/components/ui/warp-carousel";
import type { WARP_MESHES } from "@/lib/warp-meshes";

/*
 * The categories of work, in the order they appear. To add a category or a sub-category,
 * add it here; a work in content/works.json points at these ids.
 * A category with no visible work is hidden automatically (tabs, carousel and counts).
 */

/** How the gallery lays a category out. */
export type Layout = "reel" | "post" | "print" | "web" | "mixed";

export type Subcategory = { id: string; title: string };

export type Category = {
  id: string;
  /** Tab and heading. */
  title: string;
  /** One or two sentences for the "What we make" section. */
  blurb: string;
  layout: Layout;
  subcategories: Subcategory[];
  /** Its card in the Warp Carousel. "{n}" in the footer becomes the number of pieces. */
  card: {
    title: string;
    value: string;
    unit?: string;
    footer: string;
    detail: WarpCardDetail;
    labels?: string[];
    numeral: [string, string];
    accent: string;
    glow: string;
    mesh: keyof typeof WARP_MESHES;
  };
};

export const CATEGORIES: Category[] = [
  {
    id: "reels",
    title: "Reels",
    blurb: "Short vertical video, shot and edited to stop the scroll in the first second.",
    layout: "reel",
    subcategories: [
      { id: "talking-head", title: "Talking head" },
      { id: "tips", title: "Tips & how-to" },
      { id: "product", title: "Product showcase" },
      { id: "bts", title: "Behind the scenes" },
      { id: "ads", title: "Ads & promos" },
      { id: "events", title: "Events" },
      { id: "trends", title: "Trends" },
    ],
    card: {
      title: "Reels and\nshort video",
      value: "9:16",
      footer: "{n} reels",
      detail: "wave",
      numeral: ["#ffffff", "#b9ece6"],
      accent: "#ff5f40",
      glow: "#3db0aa",
      mesh: "reels",
    },
  },
  {
    id: "posts",
    title: "Social posts",
    blurb: "Feed posts, carousels and stories designed as one system, so a brand looks the same everywhere.",
    layout: "post",
    subcategories: [
      { id: "single", title: "Single posts" },
      { id: "carousels", title: "Carousels" },
      { id: "stories", title: "Stories" },
      { id: "campaigns", title: "Campaigns" },
      { id: "occasions", title: "Occasions" },
    ],
    card: {
      title: "Social\nposts",
      value: "4:5",
      footer: "{n} designs",
      detail: "cross",
      labels: ["Feed post", "4", "5"],
      numeral: ["#ffffff", "#ffc2a8"],
      accent: "#ffc2a8",
      glow: "#ff5f40",
      mesh: "posts",
    },
  },
  {
    id: "ai",
    title: "AI studio",
    blurb: "Video, avatars and product shots made with AI, then finished by hand by our designers and editors.",
    layout: "mixed",
    subcategories: [
      { id: "ai-video", title: "AI video" },
      { id: "avatars", title: "AI avatars" },
      { id: "product-shots", title: "AI product shots" },
      { id: "ai-ads", title: "AI ads" },
      { id: "visuals", title: "AI visuals" },
    ],
    card: {
      title: "AI\nstudio",
      value: "AI",
      footer: "{n} pieces",
      detail: "ring",
      numeral: ["#e6fbff", "#5fd4e0"],
      accent: "#b9ece6",
      glow: "#5fd4e0",
      mesh: "ai",
    },
  },
  {
    id: "print",
    title: "Print",
    blurb: "Menus, flyers, brochures and packaging, prepared to the printer's spec and checked before it goes to press.",
    layout: "print",
    subcategories: [
      { id: "menus", title: "Menus" },
      { id: "flyers", title: "Flyers & posters" },
      { id: "brochures", title: "Brochures" },
      { id: "stationery", title: "Business cards & stationery" },
      { id: "signage", title: "Roll-ups & signage" },
      { id: "packaging", title: "Packaging" },
    ],
    card: {
      title: "Print and\nprintables",
      value: "300",
      unit: "dpi",
      footer: "{n} pieces",
      detail: "slider",
      labels: ["Screen", "Print"],
      numeral: ["#fff4ec", "#ff8a70"],
      accent: "#ff8a70",
      glow: "#ff5f40",
      mesh: "print",
    },
  },
  {
    id: "websites",
    title: "Websites",
    blurb: "Websites and online stores we design and build, from one-page launches to full platforms. Tap a site to visit it.",
    layout: "web",
    subcategories: [
      { id: "business", title: "Business websites" },
      { id: "ecommerce", title: "Online stores" },
      { id: "landing", title: "Landing pages" },
      { id: "platforms", title: "Web apps & platforms" },
    ],
    card: {
      title: "Websites and\nonline stores",
      value: "</>",
      footer: "{n} sites",
      detail: "cross",
      labels: ["Live sites"],
      numeral: ["#ffffff", "#9fe3dc"],
      accent: "#9fe3dc",
      glow: "#3db0aa",
      mesh: "web",
    },
  },
  {
    id: "branding",
    title: "Branding & motion",
    blurb: "Logos, identities and motion graphics that give a brand its own look and movement.",
    layout: "mixed",
    subcategories: [
      { id: "identity", title: "Logos & identity" },
      { id: "motion", title: "Motion graphics" },
    ],
    card: {
      title: "Branding\nand motion",
      value: "ID",
      footer: "{n} pieces",
      detail: "ring",
      numeral: ["#ffffff", "#3db0aa"],
      accent: "#b9ece6",
      glow: "#3db0aa",
      mesh: "branding",
    },
  },
];
