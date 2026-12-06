# JSON to Converter (`jsontoconverter.com`)

> A modern, privacy-first developer utility suite built with **Astro.js**, **Tailwind CSS v4**, **CodeMirror 6**, and **Zod 4**. 100% in-browser processing with zero server uploads, zero sign-ups, and zero data collection.

[![Astro](https://img.shields.io/badge/Astro-7.4-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Zod](https://img.shields.io/badge/Zod-4.6-3E67B1?style=flat-square&logo=zod&logoColor=white)](https://zod.dev)
[![Vitest](https://img.shields.io/badge/Tests-52%20Passed-22C55E?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev)
[![License](https://img.shields.io/badge/License-MIT-gray?style=flat-square)](LICENSE)

---

## 🛠️ The 3 Core Tools

### 1. JSON to TypeScript Converter (`/json-to-typescript/`)
- **Multi-Sample Merging:** Infer schemas from up to 20 varying JSON API samples to identify optional and conditional fields.
- **Optional vs. Nullable Precision:** Distinguishes between omitted keys (`key?: type`), explicit nulls (`key: type | null`), and both simultaneously (`key?: type | null;`).
- **Flexible Declarations:** Toggle between `interface` and `type` aliases, readonly properties, export declarations, and custom root names.
- **Root Arrays & Unions:** Handles top-level arrays and mixed primitive types cleanly.
- **Copy & Download:** Instant clipboard copy and `.ts` file download.

### 2. JSON to Zod Schema Generator (`/json-to-zod/`)
- **Targeting Modern Zod 4:** Generates clean, performant Zod 4 schemas alongside inferred static TypeScript types (`z.infer<typeof Schema>`).
- **In-Memory Sample Verification:** Runs `schema.safeParse()` across all input samples safely in-browser (without `eval`) to provide immediate validation reports.
- **Format Refinements:** Recognizes email addresses, URLs, and UUIDs automatically.
- **Configurable Strictness:** Choose between `strip` (default), `.strict()`, or `.passthrough()`.

### 3. JSON to CSV Converter (`/json-to-csv/`)
- **Independent Conversion Engine:** Decoupled from the TypeScript/Zod AST for optimal spreadsheet transformation.
- **Dot-Notation Flattening:** Flattens nested JSON hierarchies (`address.city`) with a toggle to retain compact JSON strings if desired.
- **Array Preservation:** Retains child arrays as compact JSON strings inside cells—never silently multiplies rows.
- **Spreadsheet Formula-Injection Protection:** Automatically sanitizes cells starting with `=`, `+`, `-`, `@`, `\t`, `\r` by prepending a single quote (`'`), while intelligently preserving legitimate negative numbers (`-42.5`).
- **Spreadsheet Interoperability:** Custom delimiters (Comma, Semicolon, Tab, Pipe), Windows CRLF vs. Unix LF line endings, and Microsoft Excel UTF-8 BOM (`\uFEFF`) toggle.
- **Interactive Table Preview:** Fast paginated table preview alongside raw text export.

---

## 🎨 Design System: Vercel Geist Aesthetic

Built following the principles in `DESIGN.md`:
- **Color Palette:** Stark ink (`#171717`), canvas (`#fafafa`), elevated canvas (`#ffffff`), and subtle 1px hairline borders (`#ebebeb`).
- **Typography:** Clean system sans-serif display type paired with monospace code elements.
- **Responsive Layout:** Side-by-side dual-pane workspace on desktop, fluid tabbed controls (`INPUT | OUTPUT | REPORT` / `INPUT | TABLE PREVIEW | CSV TEXT`) on mobile devices.
- **Dark Mode:** Built-in theme toggle with zero-flash inline initialization and persistent `localStorage` preference.

---

## 🔒 Privacy & Security Architecture

- **100% Client-Side:** All computation occurs in browser memory and Web Workers.
- **Zero Server Uploads:** No backend APIs, no database, no session storage.
- **Zero Eval:** Does not execute untrusted user code via `eval` or `new Function`.
- **AdSense Compliant:** Advertising is disabled by default (`ADSENSE_ENABLED=false`) and ad slots are strictly separated from conversion and download controls.

---

## 🚀 Quick Start & Development

### Prerequisites
- Node.js `>=22.13.0`
- npm `>=9.6.0`

### Installation
```bash
# Clone the repository
git clone https://github.com/jsontoconverter/jsontoconverter.git
cd jsontoconverter

# Install dependencies
npm install
```

### Running Locally
```bash
# Start Astro development server
npm run dev

# Open browser at http://localhost:4321
```

### Running Tests & Type Checks
```bash
# Run Vitest test suite (52 tests)
npm test

# Run tests in watch mode
npm run test:watch

# Run TypeScript compiler checks
npm run typecheck

# Build production static output
npm run build
```

---

## ☁️ Deployment

The project builds to a completely static `dist/` directory ready for deployment on **Cloudflare Pages**, Netlify, or Vercel:

```bash
npm run build
```

See [CLOUDFLARE_DEPLOYMENT.md](CLOUDFLARE_DEPLOYMENT.md) for step-by-step custom domain and DNS instructions.

---

## 📚 Documentation Index

- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) – Project roadmap and technical architecture.
- [ARCHITECTURE.md](ARCHITECTURE.md) – System architecture diagram and module decoupling.
- [COMPETITOR_RESEARCH.md](COMPETITOR_RESEARCH.md) – Market analysis and feature differentiators.
- [SEO_KEYWORD_MAP.md](SEO_KEYWORD_MAP.md) – Keyword mapping, metadata, and structured data.
- [TESTING.md](TESTING.md) – Detailed test suite coverage and 31 CSV test cases.
- [CLOUDFLARE_DEPLOYMENT.md](CLOUDFLARE_DEPLOYMENT.md) – Cloudflare Pages zero-cost deployment guide.
- [ADSENSE_SETUP.md](ADSENSE_SETUP.md) – Google AdSense readiness and compliance checklist.
- [PRIVACY_CHECKLIST.md](PRIVACY_CHECKLIST.md) – Security verification and privacy guarantees.
- [TASKS.md](TASKS.md) – Completed implementation task tracker.

---

## 📄 License

MIT © [JSON to Converter](https://jsontoconverter.com)
