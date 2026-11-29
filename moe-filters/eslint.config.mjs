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
    // Imperative graphics: three.js / canvas buffers are mutated every frame by design,
    // and the vendored 21st.dev Warp Carousel keeps live props in a ref for its render loop.
    files: ["components/three/**", "components/ui/warp-carousel.tsx"],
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
