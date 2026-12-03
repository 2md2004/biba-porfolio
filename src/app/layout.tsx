import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { site } from "@/content/site";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: site.seo.title,
    template: "%s | BIBA",
  },
  description: site.seo.description,
  keywords: [
    "BIBA",
    "Yaye Abibatou Bâ",
    "Référente digitale",
    "portfolio digital",
    "communication digitale",
    "design graphique",
    "community management",
    "audiovisuel",
    "Dakar",
    "Sénégal",
  ],
  authors: [{ name: site.fullName }],
  creator: site.fullName,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    title: site.seo.title,
    description: site.seo.description,
    siteName: "BIBA",
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`}
        </Script>
      </head>
      <body className={inter.className}>
        <NextTopLoader color="#2F73F2" showSpinner={false} />
        {children}
      </body>
    </html>
  );
}
