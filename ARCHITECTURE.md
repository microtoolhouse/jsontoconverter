# System Architecture: JSON to Converter (`jsontoconverter.com`)

**Application Name:** JSON to Converter  
**Domain:** `https://jsontoconverter.com`  
**Framework:** Astro.js (Pages Router, SSG static output)  
**Style System:** Tailwind CSS v4 + Vercel Geist Design System  
**Client Core:** Vanilla TypeScript + CodeMirror 6 + Web Workers (100% In-Browser Execution)  

---

## 1. High-Level Architectural Diagram

```
+---------------------------------------------------------------------------------------+
|                                    Client Browser                                     |
|                                                                                       |
|  +--------------------+    +-----------------------+    +--------------------------+  |
|  |  JSON Input Pane   |    |    Options & Modes    |    |  Multi-Sample Manager    |  |
|  |  (CodeMirror 6)    |    |   (TS / Zod / CSV)    |    |   (Up to 20 Payloads)    |  |
|  +---------+----------+    +-----------+-----------+    +------------+-------------+  |
|            |                           |                             |                |
|            +---------------------------+-----------------------------+                |
|                                        |                                              |
|                                        v                                              |
|                     +--------------------------------------+                          |
|                     |       parseJson & Safe Locator       |                          |
|                     | (No eval, byte limit checks, offset) |                          |
|                     +------------------+-------------------+                          |
|                                        |                                              |
|                    +-------------------+-------------------+                          |
|                    |                                       |                          |
|                    v                                       v                          |
|  +----------------------------------+     +----------------------------------------+  |
|  |  ENGINE 1: Schema Inference      |     |  ENGINE 2: Independent CSV Engine      |  |
|  |  (Shared: TS & Zod 4)            |     |  (Completely decoupled from Engine 1)  |  |
|  |  - Multi-sample merge            |     |  - Recursive dot-notation flattening   |  |
|  |  - Optional vs Nullable logic    |     |  - Nested array JSON preservation      |  |
|  |  - Union type deduction          |     |  - RFC 4180 escaping & delimiter logic |  |
|  |  - String format recognition     |     |  - Formula-injection sanitization      |  |
|  |  - Identifier sanitization       |     |  - Microsoft Excel UTF-8 BOM toggle    |  |
|  +-----------------+----------------+     +-------------------+--------------------+  |
|                    |                                          |                       |
|         +----------+----------+                               |                       |
|         |                     |                               |                       |
|         v                     v                               v                       |
|  +---------------+   +-----------------+             +-------------------+            |
|  | TypeScript    |   | Zod 4 Schema    |             | CSV Table Preview |            |
|  | Code Emitter  |   | & Runtime Test  |             | & Raw CSV Output  |            |
|  +---------------+   +-----------------+             +-------------------+            |
|         |                     |                               |                       |
|         v                     v                               v                       |
|  +---------------+   +-----------------+             +-------------------+            |
|  | Download .ts  |   | Download .zod.ts|             | Download .csv     |            |
|  | & Copy Buffer |   | & Copy Buffer   |             | & Copy Buffer     |            |
|  +---------------+   +-----------------+             +-------------------+            |
+---------------------------------------------------------------------------------------+
```

---

## 2. Decoupled Engine Architecture

### Engine 1: Unified Schema Inference & Code Emitters (`src/lib/inference/` & `src/lib/generators/`)
- **Shared AST (`SchemaNode`):** Represents primitive types, object properties, arrays, literals, and unions.
- **Multi-Sample Merging (`mergeSamples.ts`):** Calculates empirical presence frequency across multiple samples.
  - A key missing in at least 1 sample is marked `isOptional = true` (`?`).
  - A key with `null` observed in at least 1 sample is marked `isNullable = true` (`| null`).
  - If both conditions occur: `field?: string | null;` (or in Zod: `z.string().nullable().optional()`).
- **Format Recognition:** Identifies standard string formats (Email, URL, UUID, ISO Date) without converting strings into native JavaScript Date objects, ensuring flawless JSON compatibility.
- **Zod 4 Emitter & Runtime In-Memory Validation:** Emits modern Zod 4 schemas and inferred static types (`z.infer<typeof Schema>`). Tests all supplied samples against a compiled in-memory schema without ever calling `eval`.

### Engine 2: Dedicated JSON-to-CSV Transformation Engine (`src/lib/csv/`)
- **Strict Decoupling:** Per architecture rule, JSON-to-CSV operates independently from the TypeScript/Zod schema AST.
- **Normalization & Flattening (`flattenObjects.ts`):** Accepts single objects, arrays of objects, or primitive arrays. Flattens nested objects into dot-notation paths (`address.city`).
- **Array Preservation:** Child arrays (e.g. `["tag1", "tag2"]`) are safely serialized as compact JSON strings inside the cell, guaranteeing that row counts match source data without multiplying rows.
- **Security (Anti-CSV Injection):** Automatically sanitizes cells starting with formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`) by prefixing a single quote (`'`), while intelligently detecting legitimate positive and negative numbers (`-42.5`) to prevent data corruption.
- **RFC 4180 Compliance:** Properly doubles internal quotes (`"` -> `""`) and wraps multiline or delimited values in quotes.

---

## 3. Client-Side Script Execution Model

- **No React / No Next.js / No Hydration Directives:** The site is 100% static HTML generated by Astro.
- **Vanilla TypeScript Controllers:** Interactivity is handled via dedicated controllers (`json-to-typescript.ts`, `json-to-zod.ts`, `json-to-csv.ts`) bound to semantic HTML elements.
- **Web Worker Offloading:** Web Workers handle heavy parsing and transformation tasks in background threads, maintaining 60fps UI responsiveness.

---

## 4. Directory Structure

```
src/
├── components/
│   ├── ads/          # AdSlot.astro (disabled by default)
│   ├── csv/          # CsvWorkspace, CsvOptions, CsvTablePreview, CsvStatistics
│   ├── editor/       # EditorToolbar, MobileEditorTabs
│   ├── generator/    # GeneratorWorkspace, GeneratorOptions, SampleManager, InferenceReport, ValidationResults
│   ├── layout/       # Header, Footer, ToolCard
│   └── ui/           # Toast
├── layouts/          # BaseLayout, ToolLayout, GuideLayout
├── lib/
│   ├── config/       # site.ts (centralized domain, branding, limits)
│   ├── csv/          # jsonToCsv, flattenObjects, escapeCsvValue, serializeCsv
│   ├── generators/   # typescript (generateTypes, naming), zod (generateZod)
│   ├── inference/    # inferSchema, mergeSamples
│   ├── parser/       # parseJson, getLineAndColumn
│   ├── utils/        # download, clipboard, formatBytes, fileHelpers
│   └── validation/   # validateSamples (in-memory Zod test)
├── pages/            # /, /json-to-typescript/, /json-to-zod/, /json-to-csv/, /guides/*, /about, /contact, /privacy, /terms, 404
├── scripts/          # editor.ts, theme.ts, json-to-typescript.ts, json-to-zod.ts, json-to-csv.ts
├── styles/           # global.css (Tailwind CSS v4 & Geist design tokens)
├── types/            # schema.ts, generator.ts, csv.ts
└── workers/          # inference.worker.ts, csv.worker.ts
```
