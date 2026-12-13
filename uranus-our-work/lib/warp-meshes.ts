/*
 * Mesh colour grids (6 columns × 7 rows) for the Warp Carousel cards, built from a base
 * colour plus a few soft blobs of light. Each card gets its own mood inside the Uranus palette.
 */
type Blob = { x: number; y: number; r: number; color: string; strength?: number };

const hex = (c: string) => {
  const n = parseInt(c.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (v: number[]) => "#" + v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");

function mesh(base: string, blobs: Blob[]): string[] {
  const out: string[] = [];
  const b = hex(base);
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const v = j / 6;
      let c = [...b];
      for (const blob of blobs) {
        const d = Math.hypot(u - blob.x, (v - blob.y) * 1.15) / blob.r;
        const w = Math.exp(-d * d * 2.2) * (blob.strength ?? 1);
        const k = hex(blob.color);
        c = c.map((x, n) => x + (k[n] - x) * Math.min(1, w));
      }
      out.push(toHex(c));
    }
  }
  return out;
}

export const WARP_MESHES = {
  // Reels: deep sea with a bright teal bloom low left, like a lit screen in the dark
  reels: mesh("#03161a", [
    { x: 0.15, y: 0.85, r: 0.6, color: "#3db0aa" },
    { x: 0.8, y: 0.25, r: 0.45, color: "#0d3f44" },
    { x: 0.35, y: 1.0, r: 0.3, color: "#b9ece6", strength: 0.7 },
  ]),
  // Social posts: teal into a coral sunrise
  posts: mesh("#071c20", [
    { x: 0.9, y: 0.9, r: 0.55, color: "#ff5f40" },
    { x: 0.2, y: 0.2, r: 0.5, color: "#1d6f6b" },
    { x: 0.95, y: 1.0, r: 0.25, color: "#ffc2a8", strength: 0.8 },
  ]),
  // AI studio: ice and cyan with a cool violet edge
  ai: mesh("#050f1a", [
    { x: 0.5, y: 0.45, r: 0.45, color: "#5fd4e0" },
    { x: 0.1, y: 0.1, r: 0.4, color: "#3a2f7a", strength: 0.9 },
    { x: 0.55, y: 0.5, r: 0.18, color: "#e6fbff", strength: 0.9 },
  ]),
  // Print: warm paper and coral ink
  print: mesh("#1a0d0a", [
    { x: 0.25, y: 0.3, r: 0.55, color: "#ff5f40" },
    { x: 0.8, y: 0.8, r: 0.5, color: "#f3d9c6" },
    { x: 0.1, y: 0.95, r: 0.35, color: "#3db0aa", strength: 0.7 },
  ]),
  // Websites: a night screen, teal light from below and a coral cursor glow
  web: mesh("#06121c", [
    { x: 0.8, y: 0.78, r: 0.55, color: "#3db0aa" },
    { x: 0.15, y: 0.18, r: 0.42, color: "#ff5f40", strength: 0.7 },
    { x: 0.85, y: 0.95, r: 0.22, color: "#e6fbff", strength: 0.8 },
  ]),
  // Branding and motion: teal and ice, balanced
  branding: mesh("#04171a", [
    { x: 0.7, y: 0.3, r: 0.5, color: "#3db0aa" },
    { x: 0.3, y: 0.8, r: 0.45, color: "#b9ece6", strength: 0.8 },
  ]),
} as const;
