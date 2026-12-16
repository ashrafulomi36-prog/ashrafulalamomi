import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/utils/site";
import "@/styles/globals.css";

const display = localFont({ src: "./fonts/fraunces-latin-wght-normal.woff2", variable: "--font-display", weight: "100 900", display: "swap" });
const sans = localFont({ src: "./fonts/inter-latin-wght-normal.woff2", variable: "--font-sans", weight: "100 900", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { general } = await getSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: general.site_title, template: `%s | ${general.short_name || "Omi"}` },
    description: general.description,
    keywords: general.keywords ? general.keywords.split(",").map((k) => k.trim()) : undefined,
    authors: [{ name: "Ashraful Alam Omi" }],
    alternates: { canonical: "/" },
    icons: general.favicon_url ? { icon: general.favicon_url } : undefined,
    openGraph: {
      type: "website", siteName: general.short_name, title: general.site_title, description: general.description,
      images: general.og_image_url ? [{ url: general.og_image_url }] : undefined,
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: [{ color: "#0b0c10" }], width: "device-width", initialScale: 1 };

const themeScript = (def: string) => `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:'${def}'}catch(e){document.documentElement.dataset.theme='${def}'}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { general } = await getSettings();
  const def = general.default_theme === "light" ? "light" : "dark";
  return (
    <html lang="en" data-theme={def} className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript(def) }} /></head>
      <body>{children}</body>
    </html>
  );
}
