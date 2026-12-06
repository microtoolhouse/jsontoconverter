import { siteConfig } from '../config/site';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Creates Schema.org WebSite structured data with SearchAction
 */
export function createWebSiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${siteConfig.siteUrl}/#website`,
    "name": siteConfig.name,
    "url": siteConfig.siteUrl,
    "description": siteConfig.description,
    "publisher": {
      "@id": `${siteConfig.siteUrl}/#organization`,
    },
    "inLanguage": "en-US",
  };
}

/**
 * Creates Schema.org Organization structured data
 */
export function createOrganizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${siteConfig.siteUrl}/#organization`,
    "name": siteConfig.name,
    "url": siteConfig.siteUrl,
    "logo": {
      "@type": "ImageObject",
      "url": `${siteConfig.siteUrl}/favicon-96x96.png`,
      "width": 96,
      "height": 96,
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer support",
      "email": siteConfig.contactEmail,
      "availableLanguage": ["English"],
    },
    "sameAs": [
      siteConfig.socials.github,
      siteConfig.socials.twitter,
    ].filter(Boolean),
  };
}

/**
 * Creates Schema.org SoftwareApplication structured data for tool pages
 */
export function createSoftwareAppSchema({
  name,
  description,
  url,
  operatingSystem = "Any",
  applicationCategory = "DeveloperApplication",
}: {
  name: string;
  description: string;
  url: string;
  operatingSystem?: string;
  applicationCategory?: string;
}) {
  return {
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    "name": name,
    "description": description,
    "url": url,
    "applicationCategory": applicationCategory,
    "operatingSystem": operatingSystem,
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "softwareVersion": "1.0",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock",
    },
  };
}

/**
 * Creates Schema.org FAQPage structured data
 */
export function createFaqSchema(faqs: FaqItem[], pageUrl: string) {
  if (!faqs || faqs.length === 0) return null;

  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };
}

/**
 * Creates Schema.org BreadcrumbList structured data
 */
export function createBreadcrumbSchema(items: BreadcrumbItem[], pageUrl: string) {
  if (!items || items.length === 0) return null;

  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url,
    })),
  };
}

/**
 * Creates Schema.org TechArticle structured data for guide pages
 */
export function createTechArticleSchema({
  headline,
  description,
  url,
  datePublished = "2026-11-20T00:00:00+00:00",
  dateModified = "2026-11-26T00:00:00+00:00",
}: {
  headline: string;
  description: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
}) {
  return {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    "headline": headline,
    "description": description,
    "url": url,
    "datePublished": datePublished,
    "dateModified": dateModified,
    "inLanguage": "en-US",
    "author": {
      "@type": "Organization",
      "@id": `${siteConfig.siteUrl}/#organization`,
      "name": siteConfig.author,
    },
    "publisher": {
      "@type": "Organization",
      "@id": `${siteConfig.siteUrl}/#organization`,
      "name": siteConfig.name,
      "url": siteConfig.siteUrl,
      "logo": {
        "@type": "ImageObject",
        "url": `${siteConfig.siteUrl}/favicon-96x96.png`,
      },
    },
  };
}
