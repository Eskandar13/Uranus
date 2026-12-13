import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Client-only checks (WebGL support, reduced motion, loaded font names) can only run after mount.
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
  {
    // Imperative graphics from 21st.dev (Warp Carousel, Asteroid Belt Planet, Aether Flow):
    // canvas and three.js buffers are mutated every frame by design, and live props sit in refs.
    files: ["components/ui/warp-carousel.tsx", "components/ui/asteroid-belt-planet.tsx", "components/ui/aether-flow.tsx"],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
      "react-hooks/use-memo": "off",
      "react-hooks/refs": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
