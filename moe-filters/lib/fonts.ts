import { Alexandria, Archivo, IBM_Plex_Sans_Arabic, Instrument_Sans, JetBrains_Mono } from "next/font/google";

// Display: Archivo with its width axis (the brand's original typeface, used wider and calmer).
export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
// Body: Instrument Sans, a clear, warm grotesque that stays readable at small sizes.
export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
// Technical labels.
export const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", weight: ["400", "500"] });
// Arabic: Alexandria for headings, IBM Plex Sans Arabic for reading.
export const alexandria = Alexandria({ subsets: ["arabic", "latin"], variable: "--font-alexandria", display: "swap" });
export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-ar",
  display: "swap",
});

export const latinFontVars = `${archivo.variable} ${instrument.variable} ${jetbrains.variable}`;
export const arabicFontVars = `${latinFontVars} ${alexandria.variable} ${plexArabic.variable}`;
