import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import { brand, openGraphBase, rssAlternateTypes, siteUrl } from "@/lib/config";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
});

// This root default is a real fallback: per-page `generateMetadata`
// (home, about, notes, projects) overrides this with the richer, live
// profile/content copy. Deliberately a plain string `title` (not a
// `{ default, template }` object) — the detail pages already build their own
// full "X — Harsh Pandey" titles, and a parent template would double-suffix
// them.
const defaultTitle = `${brand.name} (${brand.handle}) — ${brand.headline}`;
const defaultDescription = brand.subline;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultTitle,
  description: defaultDescription,
  alternates: { types: rssAlternateTypes },
  verification: {
    google: "Q8Q_CoQhtJKdaPAKaU4Boo3rNOyqEU_4Fl1i1HYZf0o",
  },
  openGraph: {
    ...openGraphBase,
    title: defaultTitle,
    description: defaultDescription,
    type: "website",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f8f5",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${mona.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
