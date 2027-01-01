import type { Metadata } from "next";
import { FAQS, LINKS, SERVICES } from "./content";
import type { CaseStudy } from "./case-studies";

/** The site's public address. When you buy a domain, change it here and in next.config.ts: every link Google reads follows. */
export const SITE = "https://akinthedesigner.vercel.app";
export const NAME = "Alimi Akin";

/** Title, description, address and share image of one page. */
export function pageMeta({ title, description, path, image, imageAlt }: { title: string; description: string; path: string; image: string; imageAlt: string }): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: NAME, locale: "en_US", type: "website", images },
    twitter: { card: "summary_large_image", site: "@web3kreative", creator: "@web3kreative", title, description, images },
  };
}

const PERSON = `${SITE}/#akin`;
const person = {
  "@type": "Person",
  "@id": PERSON,
  name: NAME,
  alternateName: ["Akin", "web3kreative"],
  url: SITE,
  image: `${SITE}/icon.png`,
  jobTitle: "Product Designer",
  description: "Product designer of apps, websites and social posts. Designs in Figma and ships in code.",
  knowsAbout: ["Product design", "UI/UX design", "Web design", "Mobile app design", "Social media design", "Figma"],
  sameAs: [LINKS.x, LINKS.behance, LINKS.telegram],
};

/** What the home page tells search engines: who Akin is, what is on offer and the answers in the FAQ. */
export const homeData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: NAME, alternateName: "Akin", inLanguage: "en", publisher: { "@id": PERSON } },
    {
      ...person,
      makesOffer: SERVICES.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, description: s.line, provider: { "@id": PERSON }, areaServed: "Worldwide" },
        priceSpecification: { "@type": "PriceSpecification", minPrice: Number(s.price.replace(/\D/g, "")) * 1000, priceCurrency: "USD" },
      })),
    },
    { "@type": "FAQPage", "@id": `${SITE}/#faq`, mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};

export const caseStudyData = (cs: CaseStudy) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CreativeWork",
      name: cs.metaTitle,
      headline: cs.headline,
      description: cs.metaDescription,
      url: `${SITE}/work/${cs.slug}`,
      image: `${SITE}/og/${cs.slug}.jpg`,
      dateCreated: cs.year,
      genre: cs.discipline,
      creator: person,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: NAME, item: SITE },
        { "@type": "ListItem", position: 2, name: cs.title, item: `${SITE}/work/${cs.slug}` },
      ],
    },
  ],
});
