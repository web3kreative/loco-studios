import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { FinalCta } from "@/components/cta-footer";
import { JsonLd } from "@/components/json-ld";
import { Nav } from "@/components/nav";
import { CASE_STUDIES, getCaseStudy } from "@/lib/case-studies";
import { caseStudyData, pageMeta } from "@/lib/seo";

export async function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  return pageMeta({ title: cs.metaTitle, description: cs.metaDescription, path: `/work/${cs.slug}`, image: `/og/${cs.slug}.jpg`, imageAlt: `${cs.title} by Alimi Akin: ${cs.headline}` });
}

export default async function CaseStudyPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();
  return (
    <>
      <JsonLd data={caseStudyData(cs)} />
      <Nav />
      <main className="bg-ink">
        <CaseStudy cs={cs} />
      </main>
      <FinalCta />
    </>
  );
}
