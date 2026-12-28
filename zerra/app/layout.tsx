import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zerra | Where creators grow, rank and earn",
  description:
    "Finish daily tasks, earn XP, climb the leaderboard, and get paid in USDC for real performance.",
};

export const viewport: Viewport = { themeColor: "#030810", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="bg-ink font-sans text-white">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
