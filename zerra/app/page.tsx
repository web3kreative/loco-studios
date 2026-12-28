import { Closing } from "@/components/closing";
import { Business } from "@/components/business";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Footer } from "@/components/footer";
import { MedalScene } from "@/components/medal-scene";
import { Nav } from "@/components/nav";
import { Product } from "@/components/product";

export default function Page() {
  return (
    <>
      <Nav />
      <main id="top">
        <MedalScene />
        <Product />
        <Features />
        <Business />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
