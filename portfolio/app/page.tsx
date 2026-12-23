import { About } from "@/components/about";
import { FinalCta } from "@/components/cta-footer";
import { Faq } from "@/components/faq";
import { Services } from "@/components/services";
import { Testimonials } from "@/components/testimonials";
import { HeroV2 } from "@/components/v2/hero";
import { NavV2 } from "@/components/v2/nav";
import { Opening } from "@/components/v2/opening";
import { ProcessLaunch } from "@/components/v2/process-launch";
import { WorkStack } from "@/components/v2/work-stack";

export default function Home() {
  return (
    <>
      <Opening />
      <NavV2 />
      <main>
        <HeroV2 />
        <About />
        <WorkStack />
        <Services />
        <ProcessLaunch />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
    </>
  );
}
