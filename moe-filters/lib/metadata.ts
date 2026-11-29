import type { Metadata, Viewport } from "next";
import { getDict, type Locale } from "./i18n";
import { SITE } from "./site";

export function buildMetadata(locale: Locale): Metadata {
  const d = getDict(locale);
  return {
    metadataBase: new URL(SITE.url),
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
