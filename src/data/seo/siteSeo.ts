import { siteConfig } from '../../lib/config/site';

export interface SeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  ogImage: {
    url: string;
    width: number;
    height: number;
    alt: string;
  };
  breadcrumbs?: { name: string; url: string }[];
  noIndex?: boolean;
}

export const siteSeo: Record<string, SeoMetadata> = {
  home: {
    title: "Free JSON Developer Tools – TypeScript, Zod & CSV Converter",
    description: "Convert, transform, and export JSON data instantly in your browser. Free client-side tools for TypeScript interfaces, Zod 4 schemas, and Excel CSV exports.",
    canonicalUrl: `${siteConfig.siteUrl}/`,
    primaryKeyword: "json developer tools",
    secondaryKeywords: ["json tools online", "json converter", "json utilities", "browser json tools"],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-home.png`,
      width: 1200,
      height: 630,
      alt: "JSON to Converter - Free Developer Tools for TypeScript, Zod, and CSV",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
    ],
  },
  jsonToTypescript: {
    title: "JSON to TypeScript Converter – Generate Interfaces Online",
    description: "Convert JSON objects, arrays, and multi-sample payloads into clean TypeScript interfaces and types online. Supports optional, nullable, and union inference.",
    canonicalUrl: `${siteConfig.siteUrl}/json-to-typescript/`,
    primaryKeyword: "json to typescript",
    secondaryKeywords: [
      "json to typescript converter",
      "json to typescript online",
      "json to typescript interface",
      "json to typescript type",
      "json to typescript interface generator",
    ],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-json-to-typescript.png`,
      width: 1200,
      height: 630,
      alt: "JSON to TypeScript Converter - Generate Interfaces and Types Online",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "JSON to TypeScript", url: `${siteConfig.siteUrl}/json-to-typescript/` },
    ],
  },
  jsonToZod: {
    title: "JSON to Zod Converter – Generate Zod 4 Schemas Online",
    description: "Generate Zod 4 validation schemas and inferred TypeScript types from JSON samples. Features multi-sample inference, format refinement, and zero server uploads.",
    canonicalUrl: `${siteConfig.siteUrl}/json-to-zod/`,
    primaryKeyword: "json to zod converter",
    secondaryKeywords: [
      "json to zod schema",
      "json to zod",
      "json to zod object",
      "json schema to zod object",
      "json to zod schema online",
    ],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-json-to-zod.png`,
      width: 1200,
      height: 630,
      alt: "JSON to Zod Converter - Generate Zod 4 Schemas Online",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "JSON to Zod", url: `${siteConfig.siteUrl}/json-to-zod/` },
    ],
  },
  jsonToCsv: {
    title: "JSON to CSV Converter – Convert JSON to CSV Online Free",
    description: "Convert JSON objects and arrays into downloadable CSV files for Excel and Google Sheets. Supports nested flattening, RFC 4180 escaping, and formula protection.",
    canonicalUrl: `${siteConfig.siteUrl}/json-to-csv/`,
    primaryKeyword: "json to csv converter",
    secondaryKeywords: [
      "json to csv",
      "convert json to csv",
      "json format to csv",
      "json to csv online",
      "convert json to csv online",
    ],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-json-to-csv.png`,
      width: 1200,
      height: 630,
      alt: "JSON to CSV Converter - Convert JSON to CSV Online Free",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "JSON to CSV", url: `${siteConfig.siteUrl}/json-to-csv/` },
    ],
  },
  guideJsonToTypescript: {
    title: "How to Convert JSON to TypeScript: Complete Developer Guide",
    description: "Learn how to convert JSON API responses into robust TypeScript interfaces, handle optional and nullable fields, manage union arrays, and avoid type collisions.",
    canonicalUrl: `${siteConfig.siteUrl}/guides/json-to-typescript/`,
    primaryKeyword: "convert json to typescript guide",
    secondaryKeywords: ["json to typescript best practices", "typing api responses", "typescript schema inference"],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-guide-typescript.png`,
      width: 1200,
      height: 630,
      alt: "How to Convert JSON to TypeScript Developer Guide",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Guides", url: `${siteConfig.siteUrl}/#guides` },
      { name: "JSON to TypeScript Guide", url: `${siteConfig.siteUrl}/guides/json-to-typescript/` },
    ],
  },
  guideJsonToZod: {
    title: "How to Generate Zod 4 Schemas from JSON: Developer Guide",
    description: "Master generating Zod 4 validation schemas from JSON data. Learn safe parsing, schema strictness, format refinements, and static type inference with z.infer.",
    canonicalUrl: `${siteConfig.siteUrl}/guides/json-to-zod/`,
    primaryKeyword: "generate zod schema guide",
    secondaryKeywords: ["zod 4 migration", "runtime validation json", "zod infer type guide"],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-guide-zod.png`,
      width: 1200,
      height: 630,
      alt: "Generating Zod 4 Schemas from JSON Developer Guide",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Guides", url: `${siteConfig.siteUrl}/#guides` },
      { name: "JSON to Zod Guide", url: `${siteConfig.siteUrl}/guides/json-to-zod/` },
    ],
  },
  guideJsonToCsv: {
    title: "JSON to CSV Conversion: Flattening, Excel & Security Guide",
    description: "Explore JSON to CSV conversion best practices: RFC 4180 escaping, dot-notation flattening, Excel UTF-8 BOM encoding, and spreadsheet formula injection defense.",
    canonicalUrl: `${siteConfig.siteUrl}/guides/json-to-csv/`,
    primaryKeyword: "json to csv guide",
    secondaryKeywords: ["flatten nested json to csv", "excel utf8 csv bom", "csv formula injection protection"],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-guide-csv.png`,
      width: 1200,
      height: 630,
      alt: "JSON to CSV Conversion Flattening and Security Guide",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Guides", url: `${siteConfig.siteUrl}/#guides` },
      { name: "JSON to CSV Guide", url: `${siteConfig.siteUrl}/guides/json-to-csv/` },
    ],
  },
  guideOptionalVsNullable: {
    title: "Optional vs Nullable in TypeScript and Zod: Complete Guide",
    description: "Understand undefined vs null in JSON API payloads. Learn how TypeScript and Zod represent optional properties, nullable values, and nullish coalescing patterns.",
    canonicalUrl: `${siteConfig.siteUrl}/guides/optional-vs-nullable/`,
    primaryKeyword: "optional vs nullable typescript",
    secondaryKeywords: ["typescript optional vs nullable", "zod optional vs nullable", "undefined vs null json"],
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-guide-optional.png`,
      width: 1200,
      height: 630,
      alt: "Optional vs Nullable in TypeScript and Zod Guide",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Guides", url: `${siteConfig.siteUrl}/#guides` },
      { name: "Optional vs Nullable", url: `${siteConfig.siteUrl}/guides/optional-vs-nullable/` },
    ],
  },
  about: {
    title: "About JSON to Converter – Privacy-First Developer Tools",
    description: "Learn about JSON to Converter, our privacy-first mission, zero-server architecture, and free client-side conversion tools for modern software engineering teams.",
    canonicalUrl: `${siteConfig.siteUrl}/about/`,
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-home.png`,
      width: 1200,
      height: 630,
      alt: "About JSON to Converter - Privacy-First Developer Utilities",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "About", url: `${siteConfig.siteUrl}/about/` },
    ],
  },
  contact: {
    title: "Contact JSON to Converter – Feedback and Feature Requests",
    description: "Have questions, bug reports, or feature ideas for JSON to Converter? Contact our engineering team. We prioritize developer feedback and tool improvements.",
    canonicalUrl: `${siteConfig.siteUrl}/contact/`,
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-home.png`,
      width: 1200,
      height: 630,
      alt: "Contact JSON to Converter Engineering Team",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Contact", url: `${siteConfig.siteUrl}/contact/` },
    ],
  },
  privacy: {
    title: "Privacy Policy – Zero Server Data Collection Guarantee",
    description: "Read our privacy policy. JSON to Converter executes all parsing and conversions 100% locally in your web browser. Zero server uploads, zero database storage.",
    canonicalUrl: `${siteConfig.siteUrl}/privacy/`,
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-home.png`,
      width: 1200,
      height: 630,
      alt: "JSON to Converter Privacy Policy - Zero Data Collection",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Privacy Policy", url: `${siteConfig.siteUrl}/privacy/` },
    ],
  },
  terms: {
    title: "Terms of Service – Free Client-Side Developer Utilities",
    description: "Review the terms of service for JSON to Converter. Free browser-based tools provided without warranty, registration, or hidden fees for developers worldwide.",
    canonicalUrl: `${siteConfig.siteUrl}/terms/`,
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-home.png`,
      width: 1200,
      height: 630,
      alt: "JSON to Converter Terms of Service",
    },
    breadcrumbs: [
      { name: "Home", url: `${siteConfig.siteUrl}/` },
      { name: "Terms of Service", url: `${siteConfig.siteUrl}/terms/` },
    ],
  },
  notFound: {
    title: "Page Not Found (404) – JSON to Converter",
    description: "The requested page could not be found on JSON to Converter. Explore our free JSON to TypeScript, Zod Schema, and CSV converter tools.",
    canonicalUrl: "",
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-default.png`,
      width: 1200,
      height: 630,
      alt: "Page Not Found - JSON to Converter",
    },
    noIndex: true,
  },
  serverError: {
    title: "500 – Unexpected Server Error | JSON to Converter",
    description: "An unexpected server or network error occurred while processing your request. Please reload the page or navigate to our free developer tools.",
    canonicalUrl: `${siteConfig.siteUrl}/500.html`,
    ogImage: {
      url: `${siteConfig.siteUrl}/images/og-default.png`,
      width: 1200,
      height: 630,
      alt: "Unexpected Server Error - JSON to Converter",
    },
    noIndex: true,
  },
};
