import type { Metadata } from "next";
import { About } from "@/components/about";
import { FinalCta } from "@/components/cta-footer";
import { Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Nav } from "@/components/nav";
import { Process } from "@/components/process";
import { Services } from "@/components/services";
import { Testimonials } from "@/components/testimonials";
import { Work } from "@/components/work";

// The previous home page, kept for reference and out of search.
export const metadata: Metadata = { robots: { index: false } };

export default function HomeV1() {
  return (
    <>
      <Nav base="/v1" />
      <main>
        <Hero />
        <About />
        <Work />
        <Services />
        <Process />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
    </>
  );
}
