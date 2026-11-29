import "../globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { latinFontVars } from "@/lib/fonts";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata("en");
export { viewport } from "@/lib/metadata";

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={latinFontVars}>
      <body className="grain">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
