import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/Providers";
import "../styles/global.css";
import "../styles/responsive.css";
import "../styles/collection-mobile.css";
import "../styles/pdp-mobile.css";

export const metadata: Metadata = {
  title: "Fitside – Collection",
  description:
    "Shop the Fitside collection of shirts, t-shirts, hoodies and jackets for men and women.",
  openGraph: {
    title: "Fitside – Collection",
    description:
      "Shop the Fitside collection of shirts, t-shirts, hoodies and jackets.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111111",
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@600&family=Instrument+Serif:ital@1&family=Archivo:wght@400;500&family=Familjen+Grotesk:ital,wght@0,400;0,500;0,600;1,400&display=swap";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href={FONTS} rel="stylesheet" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
