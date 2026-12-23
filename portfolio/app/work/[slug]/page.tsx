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

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  return { title: cs.metaTitle, description: cs.metaDescription };
}

export default async function CaseStudyPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();
  return (
    <>
      <Nav />
      <main className="bg-ink">
        <CaseStudy cs={cs} />
      </main>
      <FinalCta wordmark={<WordmarkV2 />} />
    </>
  );
}
