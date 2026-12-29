import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import { Playground } from "@/components/playground";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Playground",
  description: "Websites, posts and small things by Alimi Akin that never got a case study. Pick one up, throw it, or open it to look closer.",
  path: "/playground",
  image: "/og/playground.jpg",
  imageAlt: "A pile of websites, posts and 3D charms designed by Alimi Akin",
});

export default function PlaygroundPage() {
  return (
    <>
      <Nav />
      <main>
        <Playground />
      </main>
    </>
  );
}
