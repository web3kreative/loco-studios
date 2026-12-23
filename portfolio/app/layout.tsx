import type { Metadata } from "next";
import { Inter } from "next/font/google";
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

// Runs before the page is drawn. A reload starts from the top instead of wherever you were
// (Chrome still jumps back at load even when told not to, so the page is held there until then); a link
// to a section (/#about) goes straight there without the opening.
const START = `(function(){var d=document.documentElement,n=performance.getEntriesByType("navigation")[0];
if(n&&n.type==="reload"){history.scrollRestoration="manual";if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);
var top=function(){scrollTo({top:0,behavior:"instant"})},ev=["wheel","touchstart","keydown","pointerdown"],
free=function(){removeEventListener("scroll",top);ev.forEach(function(e){removeEventListener(e,free,true)})};
addEventListener("scroll",top);ev.forEach(function(e){addEventListener(e,free,true)});
addEventListener("load",function(){top();setTimeout(function(){free();history.scrollRestoration="auto"},400)})}
if(location.hash)d.classList.add("no-opening")})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="bg-page font-sans text-white">
        <script dangerouslySetInnerHTML={{ __html: START }} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
