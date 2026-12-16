import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { MapCursor } from "@/components/map-cursor";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Alimi Akin, Product Designer for Web3 and SaaS",
  description:
    "Product design for Web3 and SaaS founders, plus websites I design and build myself. Websites from $1k, product design from $2k.",
  openGraph: {
    title: "Alimi Akin, Product Designer for Web3 and SaaS",
    description: "I design apps and websites people understand and use.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-ink font-sans text-white">
        <SmoothScroll />
        <MapCursor />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
