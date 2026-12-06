export interface SiteConfig {
  name: string;
  shortName: string;
  domain: string;
  siteUrl: string;
  description: string;
  author: string;
  contactEmail: string;
  socials: {
    github: string;
    twitter: string;
  };
  adsense: {
    enabled: boolean;
    clientId: string;
  };
  limits: {
    maxSampleSizeBytes: number; // 2MB
    maxCsvSizeBytes: number; // 5MB
    maxSamples: number; // 20
    csvPreviewRows: number; // 50
  };
}

export const siteConfig: SiteConfig = {
  name: "JSON to Converter",
  shortName: "Json",
  domain: "jsontoconverter.com",
  siteUrl: process.env.PUBLIC_SITE_URL || "https://jsontoconverter.com",
  description: "Convert, transform, and export JSON data instantly with free browser-based developer tools. Generate TypeScript interfaces, Zod 4 schemas, and Excel-ready CSV files with zero server uploads.",
  author: "JSON to Converter Team",
  contactEmail: "support@jsontoconverter.com",
  socials: {
    github: "https://github.com/jsontoconverter",
    twitter: "https://twitter.com/jsontoconverter",
  },
  adsense: {
    enabled: process.env.ADSENSE_ENABLED === "true",
    clientId: process.env.ADSENSE_CLIENT_ID || "",
  },
  limits: {
    maxSampleSizeBytes: 2 * 1024 * 1024, // 2MB
    maxCsvSizeBytes: 5 * 1024 * 1024, // 5MB
    maxSamples: 20,
    csvPreviewRows: 50,
  },
};
