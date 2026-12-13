import type { Metadata, Viewport } from "next";
import { SITE } from "./site";

/*
 * Netlify builds are the preview: Netlify sets NETLIFY=true and URL (the site's address)
 * during the build. There, share links use the Netlify address and search engines are told
 * not to index the copy. Every other build (the one uploaded to cPanel) uses the real
 * subdomain and is indexable.
 */
const isNetlifyPreview = process.env.NETLIFY === "true" && Boolean(process.env.URL);
const baseUrl = isNetlifyPreview ? process.env.URL! : SITE.url;

const title = "Our work | Uranus Agency";
const description =
  "Reels, social posts, AI content, print and websites made by Uranus, a creative agency in Doha, Valencia and Latakia.";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  ...(isNetlifyPreview && { robots: { index: false, follow: false } }),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title,
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#051316",
  colorScheme: "dark",
};
