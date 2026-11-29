import { cn } from "@/lib/utils";

const LINES = [
  [56.67, 89.52, 4.49],
  [64.48, 93.83, 5.39],
  [76.78, 98.35, 6.15],
  [92.58, 101.86, 6.68],
  [110.61, 103.76, 6.96],
  [129.39, 103.76, 6.96],
  [147.42, 101.86, 6.68],
  [163.22, 98.35, 6.15],
  [175.52, 93.83, 5.39],
  [183.33, 89.52, 4.49],
] as const;

/** The filter roundel from the Moe Filters logo, on its own. */
export function Roundel({ className, fg = "currentColor", bg = "var(--ink)" }: { className?: string; fg?: string; bg?: string }) {
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="120" rx="117" ry="114" fill={fg} />
      <path d="M46,62 A74,30 0 0 1 194,62 L194,178 A74,30 0 0 1 46,178 Z" fill={bg} />
      <path d="M48,63 A72,29 0 0 0 192,63" fill="none" stroke={fg} strokeWidth="4.5" />
      <ellipse cx="120" cy="58" rx="34" ry="11" fill={bg} />
      <ellipse cx="120" cy="58" rx="42" ry="15" fill="none" stroke={fg} strokeWidth="7" />
      <g stroke={fg} strokeLinecap="round">
        {LINES.map(([x, y, w]) => (
          <line key={x} x1={x} y1={y} x2={x} y2={y + 90} strokeWidth={w} />
        ))}
      </g>
    </svg>
  );
}

/** Full Moe Filters wordmark, redrawn from the original logo. */
export function Logo({ className, fg = "var(--signal)", bg = "var(--ink)" }: { className?: string; fg?: string; bg?: string }) {
  const display = { fontFamily: "var(--font-archivo), 'Archivo', Impact, sans-serif", fontStretch: "62%" } as const;
  return (
    <svg viewBox="0 0 1710 506" className={cn("h-auto", className)} role="img" aria-label="Moe Filters" focusable="false">
      <g fill={fg} direction="ltr">
        <rect x="10" y="10" width="1690" height="486" fill="none" stroke={fg} strokeWidth="20" />
        <rect x="10" y="330" width="1690" height="21" />
        <text x="70" y="286" style={display} fontWeight={900} fontSize="300" textLength="212" lengthAdjust="spacingAndGlyphs">
          M
        </text>
        <g transform="translate(297 63)">
          <ellipse cx="120" cy="120" rx="117" ry="114" fill={fg} />
          <path d="M46,62 A74,30 0 0 1 194,62 L194,178 A74,30 0 0 1 46,178 Z" fill={bg} />
          <path d="M48,63 A72,29 0 0 0 192,63" fill="none" stroke={fg} strokeWidth="4.5" />
          <ellipse cx="120" cy="58" rx="34" ry="11" fill={bg} />
          <ellipse cx="120" cy="58" rx="42" ry="15" fill="none" stroke={fg} strokeWidth="7" />
          <g stroke={fg} strokeLinecap="round">
            {LINES.map(([x, y, w]) => (
              <line key={x} x1={x} y1={y} x2={x} y2={y + 90} strokeWidth={w} />
            ))}
          </g>
        </g>
        <text x="552" y="286" style={display} fontWeight={900} fontSize="300" textLength="1087" lengthAdjust="spacingAndGlyphs">
          E-FILTERS
        </text>
        <text
          x="74"
          y="452"
          style={{ fontFamily: "var(--font-instrument), 'Montserrat', Arial, sans-serif" }}
          fontWeight={700}
          fontSize="98"
          textLength="1562"
          lengthAdjust="spacing"
        >
          AUTOMOTIVE FILTERS
        </text>
      </g>
    </svg>
  );
}
