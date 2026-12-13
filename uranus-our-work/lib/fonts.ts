import { Inter, Sora } from "next/font/google";

// Headings: Sora, a geometric sans whose round letters echo the URANUS wordmark.
export const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
// Body: Inter, chosen for how easily it reads at small sizes on every screen.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const fontVars = `${sora.variable} ${inter.variable}`;
