import { SITE_TITLE } from "@/consts";

export function getDocumentTitle(title?: string): string {
  return title ? `${title} | ${SITE_TITLE}` : SITE_TITLE;
}

type PageMetadata = {
  title?: string;
  description?: string;
  ogType?: "website" | "article";
  noIndex?: boolean;
};

export function resolvePageMetadata({
  title,
  description = "@cristianbgp",
  ogType = "website",
  noIndex = false,
}: PageMetadata) {
  return {
    description,
    documentTitle: getDocumentTitle(title),
    ogType,
    ...(noIndex ? { robots: "noindex, follow" } : {}),
  };
}

export const person = {
  "@type": "Person",
  "@id": "https://cristianbgp.com/#person",
  name: SITE_TITLE,
  jobTitle: "Software Engineer",
  url: "https://cristianbgp.com/",
  sameAs: [
    "https://github.com/cristianbgp",
    "https://www.linkedin.com/in/cristianbgp",
    "https://x.com/cristianbgp",
  ],
};
