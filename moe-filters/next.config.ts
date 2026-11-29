import type { NextConfig } from "next";

// Static export: the site builds to plain HTML/CSS/JS in `out/` and runs on any host
// (shared hosting, Netlify, Vercel, Cloudflare Pages, S3...), like the current moefilters.com.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
