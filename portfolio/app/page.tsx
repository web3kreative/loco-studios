import type { Metadata } from "next";
import { About } from "@/components/about";
import { FinalCta } from "@/components/cta-footer";
import { Faq } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { Services } from "@/components/services";
import { HeroV2 } from "@/components/v2/hero";
import { NavV2 } from "@/components/v2/nav";
import { Opening } from "@/components/v2/opening";
import { ProcessLaunch } from "@/components/v2/process-launch";
import { TestimonialsCanvas } from "@/components/v2/testimonials-canvas";
import { WorkStack } from "@/components/v2/work-stack";
import { homeData, pageMeta } from "@/lib/seo";

const meta = pageMeta({
  title: "Alimi Akin, Product Designer for Web3 and SaaS",
  description: "Product design for Web3 and SaaS founders, plus websites I design and build myself. Websites from $1k, product design from $2k.",
  path: "/",
  image: "/og/home.jpg",
  imageAlt: "Alimi Akin. I design apps and websites people understand and use.",
});
export const metadata: Metadata = { ...meta, title: { absolute: "Alimi Akin, Product Designer for Web3 and SaaS" } };

export default function Home() {
  return (
    <>
      <JsonLd data={homeData} />
      <Opening />
      <NavV2 />
      <main>
        <HeroV2 />
        <About />
        <WorkStack />
        <Services />
        <ProcessLaunch />
        <TestimonialsCanvas />
        <Faq />
        <FinalCta />
      </main>
    </>
  );
}
