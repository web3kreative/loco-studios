import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { FinalCta } from "@/components/cta-footer";
import { Nav } from "@/components/nav";
import { WordmarkV2 } from "@/components/v2/wordmark";
import { CASE_STUDIES, getCaseStudy } from "@/lib/case-studies";

export async function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/v2/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  return { title: cs.metaTitle, description: cs.metaDescription, robots: { index: false } };
}

// Same case study as /work/[slug], with its links kept inside v2.
const inV2 = (l: { name: string; href: string }) => ({ ...l, href: `/v2${l.href.replace(/^\/#/, "#")}` });

export default async function CaseStudyPageV2(props: PageProps<"/v2/work/[slug]">) {
  const { slug } = await props.params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();
  return (
    <>
      <Nav base="/v2" />
      <main>
        <CaseStudy cs={{ ...cs, previous: inV2(cs.previous), next: inV2(cs.next) }} />
      </main>
      <FinalCta wordmark={<WordmarkV2 />} />
    </>
  );
}
