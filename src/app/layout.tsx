// The root of the whole site: fonts, page title, and the AuthProvider that
// every page can ask "who is signed in?".

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { AuthProvider } from "@/components/AuthProvider";

import "./globals.css";

// Fonts are bundled with the site (no Google Fonts request, works offline).
// Each one sets a CSS variable that sentaku-theme.css uses.
const outfit = localFont({
  src: "../fonts/Outfit-Bold.ttf",
  weight: "700",
  variable: "--font-outfit",
  display: "swap",
});
const workSans = localFont({
  src: [
    { path: "../fonts/WorkSans-Regular.ttf", weight: "400" },
    { path: "../fonts/WorkSans-Bold.ttf", weight: "700" },
  ],
  variable: "--font-work-sans",
  display: "swap",
});
// Hiragana, katakana and punctuation only (about 30 KB), for the greeting.
const kana = localFont({
  src: "../fonts/NotoSansJP-Kana-Subset.otf",
  variable: "--font-kana",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SenTaku",
  description: "SenTaku, the anime community.",
};

export const viewport: Viewport = {
  themeColor: "#00B484",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${workSans.variable} ${kana.variable}`}>
      <body className="bg-ink text-fg antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
