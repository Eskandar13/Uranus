import { cn } from "@/lib/utils";
import { RING } from "@/components/brand/logo";

/**
 * The logo's open ring on its own, as a stroke. With `draw`, it draws itself in once (CSS only).
 * Used as the quiet stand-in for the planet while three.js loads, and as a small brand mark.
 */
export function OrbitRing({
  className,
  draw = false,
  strokeScale = 1,
}: {
  className?: string;
  draw?: boolean;
  /** Thicker or thinner than the logo's own ring. */
  strokeScale?: number;
}) {
  const { cx, cy, r, stroke, openDeg } = RING;
  const a = ((openDeg / 2) * Math.PI) / 180;
  const x = cx + r * Math.cos(a);
  const y1 = cy + r * Math.sin(a);
  const y2 = cy - r * Math.sin(a);
  const pad = stroke * strokeScale;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${cx * 2 + pad * 2} ${cy * 2 + pad * 2}`}
      className={cn("overflow-visible", className)}
      aria-hidden="true"
      fill="none"
    >
      <path
        d={`M ${x} ${y1} A ${r} ${r} 0 1 1 ${x} ${y2}`}
        stroke="currentColor"
        strokeWidth={stroke * strokeScale}
        strokeLinecap="round"
        pathLength={1}
        className={draw ? "ring-draw" : undefined}
      />
    </svg>
  );
}
