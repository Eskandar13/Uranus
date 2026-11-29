import "../globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { arabicFontVars } from "@/lib/fonts";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata("ar");
export { viewport } from "@/lib/metadata";

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={arabicFontVars}>
      <body className="grain">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
