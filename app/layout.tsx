import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hamadin El Mostapha — Développeur Web Full Stack",
  description:
    "Portfolio de Hamadin El Mostapha, développeur web full stack à Béni Mellal : JavaScript, React, PHP, MySQL. Créateur de LettMotes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
