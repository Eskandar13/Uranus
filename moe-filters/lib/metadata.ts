import type { Metadata, Viewport } from "next";
import { getDict, type Locale } from "./i18n";
import { SITE } from "./site";

/*
 * Netlify builds are the customer preview: Netlify sets NETLIFY=true and URL (the site's
 * address) during the build. There, share links and the preview image use the Netlify
 * address, and search engines are told not to index the copy. Every other build (the one
 * uploaded to cPanel) uses the real domain and is indexable.
 */
const isNetlifyPreview = process.env.NETLIFY === "true" && Boolean(process.env.URL);
const baseUrl = isNetlifyPreview ? process.env.URL! : SITE.url;

export function buildMetadata(locale: Locale): Metadata {
  const d = getDict(locale);
  return {
    metadataBase: new URL(baseUrl),
    ...(isNetlifyPreview && { robots: { index: false, follow: false } }),
    title: d.meta.title,
    description: d.meta.description,
    alternates: {
      canonical: locale === "en" ? "/" : "/ar/",
      languages: { en: "/", ar: "/ar/" },
    },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title: d.meta.title,
      description: d.meta.description,
      locale: locale === "en" ? "en_US" : "ar_SY",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "Moe Filters, official MANN-FILTER distributor in Syria" }],
    },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
    icons: { icon: "/icon.svg" },
  };
}

export const viewport: Viewport = {
  themeColor: "#03110a",
  colorScheme: "dark",
};
