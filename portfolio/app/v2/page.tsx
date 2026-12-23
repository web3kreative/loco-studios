import type { Metadata } from "next";
import { About } from "@/components/about";
import { FinalCta } from "@/components/cta-footer";
import { Faq } from "@/components/faq";
import { Services } from "@/components/services";
import { Testimonials } from "@/components/testimonials";
import { HeroV2 } from "@/components/v2/hero";
import { NavV2 } from "@/components/v2/nav";
import { ProcessLaunch } from "@/components/v2/process-launch";
import { WordmarkV2 } from "@/components/v2/wordmark";
import { WorkStack } from "@/components/v2/work-stack";

// A second version of the home page to compare with "/". Kept out of search until one is chosen.
export const metadata: Metadata = { robots: { index: false } };

export default function HomeV2() {
  return (
    <>
      <NavV2 />
      <main>
        <HeroV2 />
        <About />
        <WorkStack />
        <Services />
        <ProcessLaunch />
        <Testimonials />
        <Faq />
        <FinalCta wordmark={<WordmarkV2 />} />
      </main>
    </>
  );
}
