import type { Metadata } from "next";
import { Manrope, Nunito } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { isShopifyConfigured } from "@/lib/shopify";
import { getSiteUrl, siteConfig } from "@/lib/site";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Volsa Beauty | Under-eye patches",
    template: "%s | Volsa",
  },
  description: siteConfig.description,
  applicationName: "Volsa Beauty",
  openGraph: {
    type: "website",
    siteName: "Volsa Beauty",
    title: "Volsa Beauty | Under-eye patches",
    description: siteConfig.description,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Volsa Beauty | Under-eye patches",
    description: siteConfig.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <CartProvider shopifyEnabled={isShopifyConfigured()}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
