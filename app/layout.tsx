import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  Bricolage_Grotesque,
  Fraunces,
  Geist,
  Geist_Mono,
  Noto_Nastaliq_Urdu,
} from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BagDrawer, CartToast } from "@/components/bag-drawer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400"],
  display: "swap",
});

const title = "Bachat Bites — Achha khana. Aadhi qeemat.";
const description =
  "Bachat Bites is Pakistan’s surplus-food marketplace. Rescue fresh, same-day surplus meals from top-rated restaurants, bakeries and kitchens in Lahore, Karachi & Islamabad at up to 60% off.";

export const metadata: Metadata = {
  title: {
    default: title,
    template: "%s · Bachat Bites",
  },
  description,
  applicationName: "Bachat Bites",
  keywords: [
    "Bachat Bites",
    "food waste Pakistan",
    "surplus food",
    "discounted food Lahore",
    "food rescue",
    "restaurant deals Karachi",
    "Islamabad food deals",
    "food waste app",
  ],
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_PK",
    siteName: "Bachat Bites",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf5e9",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} ${fraunces.variable} ${nastaliq.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        <CartProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:font-bold focus:text-cream"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <BagDrawer />
          <CartToast />
        </CartProvider>
      </body>
    </html>
  );
}
