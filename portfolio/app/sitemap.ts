import type { MetadataRoute } from "next";
import { CASE_STUDIES } from "@/lib/case-studies";
import { SITE } from "@/lib/seo";

// New case studies are added by themselves.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, images: [`${SITE}/og/akin.jpg`] },
    { url: `${SITE}/playground`, images: [`${SITE}/og/playground.jpg`] },
    ...CASE_STUDIES.map((c) => ({ url: `${SITE}/work/${c.slug}`, images: c.rows.flat().map(([file]) => `${SITE}/images/work/${c.slug}/${file}.webp`) })),
  ];
}
