# Implementation Plan: JSON to Converter (`jsontoconverter.com`)

**Objective:** Build a production-grade, 100% client-side, zero-backend JSON developer utility suite powered by Astro.js, Tailwind CSS (Vercel Geist aesthetic), CodeMirror 6, and Vitest.

---

## 1. Architectural Principles & Constraints

1. **Strictly Astro + Native TypeScript:**
   - No React, no Next.js, no `@astrojs/react`, no React DOM, no JSX runtime hydration.
   - All client-side interactivity is handled via vanilla TypeScript modules, custom events, Web Workers, and standard DOM APIs.
2. **Privacy-First (100% In-Browser Execution):**
   - Zero telemetry containing user JSON.
   - No external API requests, no backend storage, no eval, no `new Function`.
   - Web Workers execute computationally heavy tasks (inference, CSV parsing) without freezing the UI thread.
3. **Engine Isolation:**
   - **Engine 1 (Inference Engine):** Shared between TypeScript and Zod 4. Handles single and multi-sample parsing, structural merging, field presence counts, optional/nullable detection, union generation, and naming.
   - **Engine 2 (CSV Engine):** Completely independent from the schema inference engine. Handles tabular flattening, row normalization, RFC 4180 escaping/quoting, formula-injection sanitization, UTF-8 BOM encoding, and streaming/chunked table preview.
4. **Vercel Geist Design System:**
   - Follows `DESIGN.md`: ink (`#171717`), canvas (`#fafafa`), elevated canvas (`#ffffff`), 1px hairlines (`#ebebeb`), 6px border radii on controls, Geist Sans and Geist Mono typography, clean mobile tab controls.
   - Light theme default with seamless dark mode support.
5. **Monetization & AdSense Readiness:**
   - `AdSlot.astro` is disabled by default (`ADSENSE_ENABLED=false`).
   - Strict layout isolation: ads are never placed adjacent to copy/download buttons or tool viewports.

---

## 2. Technical Phases & Milestones

### Phase 1: Environment & Architecture Setup
- [x] Inspect existing workspace (Astro 7.4.13, Node 22.13.1 compatibility check).
- [ ] Configure Tailwind CSS v4 / PostCSS with Vercel Geist design tokens.
- [ ] Set up Vitest testing harness and TypeScript configuration.
- [ ] Install necessary dev dependencies (`codemirror`, `@codemirror/lang-json`, `@codemirror/lang-javascript`, `@codemirror/theme-one-dark`, `papaparse`, `vitest`).

### Phase 2: Core Parsing & Shared Infrastructure
- Build `lib/parser/parseJson.ts`: Safe JSON parsing with precise line/column detection using `jsonc-parser` or character-offset scanner.
- Build input limits & validation guards (2MB per TS/Zod sample, 5MB CSV, up to 20 samples).
- Build `lib/utils/download.ts`, `clipboard.ts`, and `fileHelpers.ts`.

### Phase 3: Inference Engine, TypeScript & Zod 4 Emitters
- Build `lib/inference/inferSchema.ts`:
  - Single and multi-sample merging (`mergeSamples.ts`).
  - Differentiate optional (`field?: string`), nullable (`field: string | null`), and optional-nullable (`field?: string | null`).
  - Union type inference (primitive unions, object unions).
  - Configurable string format detection (UUID, ISO 8601, Email, URL).
- Build `lib/generators/typescript/generateTypes.ts`:
  - Interface vs Type alias toggle.
  - Export declaration, readonly properties, root name customization.
  - Safe identifier sanitization and nested type deduplication.
- Build `lib/generators/zod/generateZod.ts`:
  - Modern **Zod 4** syntax (`z.object`, `z.string()`, `z.number()`, `z.array()`, `z.union()`, `z.optional()`, `z.nullable()`).
  - Strict vs strip object mode.
  - `z.infer<typeof ...>` type export.
- Build `lib/validation/validateSamples.ts`:
  - In-browser runtime validation of provided sample payloads against inferred Zod schema.
  - Field-level validation reporting.

### Phase 4: Independent JSON to CSV Transformation Engine
- Build `lib/csv/jsonToCsv.ts`:
  - Deep flattening with dot-notation (`a.b.c`).
  - Nested array handling: JSON string preservation inside cell (no accidental row duplication).
  - Heterogeneous object union column detection in order of first appearance.
  - RFC 4180 compliance: double quotes escaping (`""`), newline preservation, custom delimiters (comma, semicolon, tab).
  - **Formula Injection Protection:** Automatic escaping for leading `=`, `+`, `-`, `@`, `\t`, `\r` (without corrupting genuine negative numbers like `-12.5`).
  - UTF-8 BOM toggle (`\uFEFF`) and CRLF vs LF toggle.
- Build CSV Table Preview generator (paginated/limited preview for UI speed, full download preservation).

### Phase 5: Astro UI Components & Client Scripts
- Build layout components: `Header.astro`, `Footer.astro`, `Navigation.astro`.
- Build editor components: `JsonEditor.astro` (CodeMirror 6), `CodeOutput.astro`, `CsvTablePreview.astro`, `EditorToolbar.astro`, `MobileEditorTabs.astro`.
- Build workspace components:
  - `GeneratorWorkspace.astro` (for TypeScript & Zod).
  - `CsvWorkspace.astro` (for CSV).
  - `InferenceReport.astro` and `ValidationResults.astro`.
- Build client TypeScript controllers:
  - `scripts/json-to-typescript.ts`
  - `scripts/json-to-zod.ts`
  - `scripts/json-to-csv.ts`
  - Web Workers: `workers/inference.worker.ts`, `workers/csv.worker.ts` with transparent main-thread fallback.

### Phase 6: Landing Pages, Guides, Content & SEO
- Pages:
  - `/` (Home featuring 3 live interactive tool cards).
  - `/json-to-typescript/`
  - `/json-to-zod/`
  - `/json-to-csv/`
  - `/guides/json-to-typescript/`
  - `/guides/json-to-zod/`
  - `/guides/json-to-csv/`
  - `/guides/optional-vs-nullable/`
  - `/about/`, `/contact/`, `/privacy/`, `/terms/`, `404.astro`.
- SEO & Meta:
  - Structured data (`SoftwareApplication`, `FAQPage`, `TechArticle`).
  - `sitemap.xml`, `robots.txt`, Open Graph tags.
  - Centralized `site.config.ts`.

### Phase 7: Testing & Verification
- Unit test suite:
  - `tests/parser/`
  - `tests/inference/`
  - `tests/typescript/`
  - `tests/zod/`
  - `tests/csv/` (30+ comprehensive edge cases verified with PapaParse).
- TypeScript compiler verification (`astro check` / `tsc`).
- Full production static build (`npm run build`).

### Phase 8: Documentation & Handover
- Complete documentation files:
  - `README.md`
  - `COMPETITOR_RESEARCH.md`
  - `SEO_KEYWORD_MAP.md`
  - `ARCHITECTURE.md`
  - `TESTING.md`
  - `CLOUDFLARE_DEPLOYMENT.md`
  - `ADSENSE_SETUP.md`
  - `PRIVACY_CHECKLIST.md`
  - `TASKS.md`
