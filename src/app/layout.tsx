import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { clientConfig } from "@/config/clientConfig";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${clientConfig.companyName} | AI Luxury Charter & Concierge Quote Portal`,
  description: `${clientConfig.tagline} — Instant 30-second private charter estimate and bespoke AI itinerary in ${clientConfig.location}.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeStyle = {
    "--brand-primary": clientConfig.brandColors.primary,
    "--brand-accent": clientConfig.brandColors.accent,
    "--brand-surface": clientConfig.brandColors.surface,
  } as CSSProperties;

  return (
    <html
      lang="en"
      style={themeStyle}
      className={`${cormorant.variable} ${jakarta.variable} dark overflow-x-hidden`}
    >
      <body className="min-h-screen overflow-x-hidden bg-[var(--brand-primary)] text-slate-100 antialiased selection:bg-[#D4AF37]/30 selection:text-[#F5E2A8]">
        {children}
      </body>
    </html>
  );
}
