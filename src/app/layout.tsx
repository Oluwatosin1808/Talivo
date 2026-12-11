import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";

import "./globals.css";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { site } from "@/lib/content";

/* Editorial display face + highly readable body face.
   Swap these two calls to re-type the whole site. */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Talivo — Get work. Get hired. Get paid.",
    template: "%s · Talivo",
  },
  description: site.metaDescription,
  keywords: [
    "Talivo",
    "gigs Nigeria",
    "short-term work",
    "freelance Lagos",
    "hire for a task",
    "gig marketplace",
  ],
  openGraph: {
    type: "website",
    siteName: "Talivo",
    locale: "en_NG",
    title: "Talivo — Get work. Get hired. Get paid.",
    description: site.metaDescription,
  },
  twitter: {
    card: "summary",
    title: "Talivo — Get work. Get hired. Get paid.",
    description: site.metaDescription,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        {/* The provider reads the auth cookie, so Cache Components needs a
            Suspense boundary around it. */}
        <Suspense>
          <ConvexAuthNextjsServerProvider>
            {children}
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}
