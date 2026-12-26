import type { Metadata } from "next";
import { Anton, Great_Vibes, Manrope } from "next/font/google";
import "./globals.css";

// Self-hosted at build time by next/font: no render-blocking Google Fonts
// request, no layout shift, only the weights actually used.
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-great-vibes", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: "Hamadin El Mostapha — Développeur Web Full Stack",
  description:
    "Portfolio de Hamadin El Mostapha, développeur web full stack à Béni Mellal : JavaScript, React, PHP, MySQL. Créateur de LettMotes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${anton.variable} ${greatVibes.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
