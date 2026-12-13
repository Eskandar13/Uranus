import "./globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { MediaGuard } from "@/components/site/media-guard";
import { fontVars } from "@/lib/fonts";

export { metadata, viewport } from "@/lib/metadata";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontVars}>
      <body className="grain">
        <a
          href="#work"
          className="sr-only z-[80] rounded-full bg-paper px-4 py-2 font-medium text-abyss focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to our work
        </a>
        <SmoothScroll>{children}</SmoothScroll>
        <MediaGuard />
      </body>
    </html>
  );
}
