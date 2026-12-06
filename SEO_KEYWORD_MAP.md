# SEO Keyword Map & Architecture

**Domain:** `https://jsontoconverter.com`  
**Target Markets:** United States, United Kingdom, Canada, Australia (International English)  
**Strategy:** Static generation, high core web vitals, rich structured data (`SoftwareApplication`, `TechArticle`, `FAQPage`), clear semantic hierarchy, zero keyword cannibalization.

---

## 1. Route & Keyword Mapping

| Route | Page Title | Primary Keyword | Secondary Keywords | Target Audience |
| :--- | :--- | :--- | :--- | :--- |
| `/` | **Free JSON Developer Tools – Convert to TypeScript, Zod & CSV** | json developer tools | json tools online, json converter, json utilities, browser json tools | Full-stack, Frontend, API engineers, Students |
| `/json-to-typescript/` | **JSON to TypeScript Converter – Generate Interfaces Online** | json to typescript | json to typescript converter, json to typescript online, json to typescript generator, json to typescript interface, json to typescript interface generator, convert json to typescript, generate typescript types from json, json array to typescript, nested json to typescript | TypeScript, React, Next.js, Node.js engineers |
| `/json-to-zod/` | **JSON to Zod Converter – Generate Zod Schemas Online** | json to zod | json to zod converter, json to zod schema, json to zod generator, zod schema generator, generate zod schema from json, json to zod online, zod typescript generator, json schema to zod object | TypeScript developers, Full-stack engineers, Zod 4 users |
| `/json-to-csv/` | **JSON to CSV Converter – Convert JSON to CSV Online** | json to csv | json to csv converter, json to csv online, convert json to csv, json to csv file, json array to csv, json to csv converter online free, json data to csv, json file to csv converter, nested json to csv, json to excel converter, convert json array to csv online, export json to csv | Data analysts, Developers, Excel & spreadsheet users |
| `/guides/json-to-typescript/` | **How to Convert JSON to TypeScript Interfaces & Types Guide** | convert json to typescript guide | json to typescript best practices, typing api responses, typescript schema inference | Developers learning TS type definitions |
| `/guides/json-to-zod/` | **How to Generate Zod 4 Validation Schemas from JSON Guide** | generate zod schema guide | zod 4 migration, runtime validation json, zod infer type guide | Developers creating runtime validation layers |
| `/guides/json-to-csv/` | **JSON to CSV Conversion: Flattening, Excel & Security Guide** | json to csv guide | flatten nested json to csv, excel utf8 csv bom, csv formula injection protection | Developers & analysts exporting spreadsheet datasets |
| `/guides/optional-vs-nullable/` | **Optional vs Nullable in TypeScript and Zod Explained** | optional vs nullable typescript | typescript optional vs nullable, zod optional vs nullable, undefined vs null json | Engineers debugging API contracts |
| `/about/` | **About JSON to Converter – Privacy-First Developer Utilities** | about json to converter | free json developer tools, client-side developer utilities | All users & auditors |
| `/contact/` | **Contact & Feedback – JSON to Converter** | contact json to converter | report bug, feature request | Users submitting feedback |
| `/privacy/` | **Privacy Policy – Zero Server Data Collection** | privacy policy | client-side data privacy, local processing guarantee | Compliance & privacy-conscious devs |
| `/terms/` | **Terms of Service – Free Open Developer Utilities** | terms of service | terms of use | General audience |

---

## 2. Meta Descriptions & H1 Tags

### Home (`/`)
- **Title:** Free JSON Developer Tools – Convert to TypeScript, Zod & CSV
- **H1:** Free JSON Developer Tools
- **Subheading:** Convert JSON data into TypeScript interfaces, Zod validation schemas, and spreadsheet-ready CSV files instantly in your browser.
- **Meta Description:** Free, privacy-first JSON developer toolkit. Convert JSON to TypeScript interfaces, Zod 4 schemas, and Excel-ready CSV files with zero server uploads and instant browser processing.

### JSON to TypeScript (`/json-to-typescript/`)
- **Title:** JSON to TypeScript Converter – Generate Interfaces Online
- **H1:** Free JSON to TypeScript Converter
- **Meta Description:** Convert JSON objects, arrays, and multi-sample API payloads into clean TypeScript interfaces and type aliases online. Supports optional, nullable, union types, and custom naming.

### JSON to Zod (`/json-to-zod/`)
- **Title:** JSON to Zod Converter – Generate Zod Schemas Online
- **H1:** Free JSON to Zod Schema Generator
- **Meta Description:** Generate Zod 4 validation schemas and inferred TypeScript types from JSON samples. Features multi-sample inference, runtime sample verification, and zero server uploads.

### JSON to CSV (`/json-to-csv/`)
- **Title:** JSON to CSV Converter – Convert JSON to CSV Online
- **H1:** Free JSON to CSV Converter
- **Meta Description:** Convert JSON objects and arrays into downloadable CSV files for Excel and Google Sheets. Supports nested object flattening, RFC 4180 escaping, formula-injection protection, and UTF-8 BOM.

---

## 3. Structured Data (Schema.org) Implementation

1. **`SoftwareApplication` on Tool Pages:**
   - Name: `JSON to TypeScript Converter` / `JSON to Zod Schema Generator` / `JSON to CSV Converter`
   - ApplicationCategory: `DeveloperApplication` / `UtilitiesApplication`
   - OperatingSystem: `Any (Web Browser)`
   - Offers: `Price: 0, PriceCurrency: USD`
2. **`WebSite` & `Organization` on Homepage:**
   - Name: `JSON to Converter`
   - URL: `https://jsontoconverter.com`
3. **`FAQPage` on Tool & Guide Pages:**
   - 4–6 comprehensive, domain-specific FAQs per tool covering edge cases, types, delimiters, and local browser processing.
4. **`TechArticle` on Guide Pages:**
   - Author, Publisher, Headline, DatePublished, DateModified.

---

## 4. Crawl & Indexing Directives

- **Robots.txt:** Allow all user agents (`User-agent: *`, `Allow: /`), with explicit link to `https://jsontoconverter.com/sitemap-index.xml`.
- **Canonicals:** Self-referential canonical URLs dynamically configured via centralized `site.config.ts`.
- **Staging / Unconfigured Protection:** When `PUBLIC_SITE_URL` is default localhost or not set, automatically render `<meta name="robots" content="noindex, nofollow" />` to safeguard staging builds.
