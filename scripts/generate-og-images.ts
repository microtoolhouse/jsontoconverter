import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const imagesDir = path.resolve('public/images');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

interface ImageConfig {
  filename: string;
  badge: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  toolIcon: string;
  tagColor: string;
  tags: string[];
}

const images: ImageConfig[] = [
  {
    filename: 'og-home.png',
    badge: '100% In-Browser • Zero Server Uploads',
    badgeColor: '#3B82F6',
    title: 'Free JSON Developer Tools',
    subtitle: 'Convert JSON to TypeScript, Zod 4 Schemas & Excel-Ready CSV files instantly.',
    toolIcon: '{ }',
    tagColor: '#3B82F6',
    tags: ['TypeScript 5+', 'Zod 4 Ready', 'RFC 4180 CSV', 'Privacy-First']
  },
  {
    filename: 'og-json-to-typescript.png',
    badge: 'TypeScript 5+ Interface Generator',
    badgeColor: '#3178C6',
    title: 'JSON to TypeScript Converter',
    subtitle: 'Generate clean interfaces, types & union models from JSON with multi-sample inference.',
    toolIcon: 'TS',
    tagColor: '#3178C6',
    tags: ['Multi-Sample Merging', 'Optional & Nullable', 'Type Aliases', 'No Server Uploads']
  },
  {
    filename: 'og-json-to-zod.png',
    badge: 'Runtime Validation Schema Generator',
    badgeColor: '#8B5CF6',
    title: 'JSON to Zod Schema Generator',
    subtitle: 'Generate Zod 4 validation schemas and static inferred types with instant live verification.',
    toolIcon: 'z',
    tagColor: '#8B5CF6',
    tags: ['Zod 4 Target', 'z.infer Static Types', 'Format Detection', 'Safe Parsing']
  },
  {
    filename: 'og-json-to-csv.png',
    badge: 'RFC 4180 Spreadsheet Converter',
    badgeColor: '#10B981',
    title: 'JSON to CSV Converter',
    subtitle: 'Convert JSON objects & arrays into downloadable CSV files for Excel & Google Sheets.',
    toolIcon: 'CSV',
    tagColor: '#10B981',
    tags: ['Dot-Notation Flattening', 'Formula Injection Defense', 'UTF-8 BOM', 'Interactive Preview']
  },
  {
    filename: 'og-guide-typescript.png',
    badge: 'Engineering Reference Guide',
    badgeColor: '#3178C6',
    title: 'How to Convert JSON to TypeScript',
    subtitle: 'Comprehensive guide on typing API responses, union arrays, and handling optional properties.',
    toolIcon: 'TS',
    tagColor: '#3178C6',
    tags: ['Developer Guide', 'Type Modeling', 'AST Synthesis', 'API Integration']
  },
  {
    filename: 'og-guide-zod.png',
    badge: 'Engineering Reference Guide',
    badgeColor: '#8B5CF6',
    title: 'Generating Zod 4 Schemas from JSON',
    subtitle: 'Runtime boundary validation, strictness modes, and automated format refinements.',
    toolIcon: 'z',
    tagColor: '#8B5CF6',
    tags: ['Developer Guide', 'Runtime Validation', 'Zod 4 Architecture', 'Safe Parsing']
  },
  {
    filename: 'og-guide-csv.png',
    badge: 'Engineering Reference Guide',
    badgeColor: '#10B981',
    title: 'JSON to CSV: Flattening & Security',
    subtitle: 'Dot-notation unwrapping, Excel UTF-8 BOM encoding, and formula injection defense.',
    toolIcon: 'CSV',
    tagColor: '#10B981',
    tags: ['Developer Guide', 'RFC 4180', 'CSV Injection Defense', 'Excel Compatibility']
  },
  {
    filename: 'og-guide-optional.png',
    badge: 'Engineering Reference Guide',
    badgeColor: '#EC4899',
    title: 'Optional vs Nullable in TypeScript & Zod',
    subtitle: 'Understanding undefined vs null in JSON API payloads and data schemas.',
    toolIcon: '?',
    tagColor: '#EC4899',
    tags: ['Developer Guide', 'TypeScript', 'Zod Validation', 'Schema Design']
  },
  {
    filename: 'og-default.png',
    badge: 'Free JSON Developer Toolkit',
    badgeColor: '#3B82F6',
    title: 'JSON to Converter',
    subtitle: 'Convert JSON to TypeScript, Zod Schemas, and Excel CSV spreadsheets locally in-browser.',
    toolIcon: '{ }',
    tagColor: '#3B82F6',
    tags: ['Client-Side Only', 'No Sign-up', 'Zero Telemetry', 'Fast & Free']
  }
];

function escapeXml(unsafe: string) {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function generateImages() {
  console.log('Generating Open Graph 1200x630 PNG images...');

  for (const item of images) {
    const tagsXml = item.tags.map((tag, idx) => {
      const x = 80 + idx * 230;
      return `
        <g transform="translate(${x}, 500)">
          <rect width="210" height="38" rx="19" fill="#18181b" stroke="#27272a" stroke-width="1.5" />
          <text x="105" y="24" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="500" text-anchor="middle">${escapeXml(tag)}</text>
        </g>
      `;
    }).join('\n');

    const svg = `
      <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow" cx="80%" cy="20%" r="60%">
            <stop offset="0%" stop-color="${item.badgeColor}" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#09090b" stop-opacity="0" />
          </radialGradient>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#27272a" stroke-width="0.7" opacity="0.3" />
          </pattern>
        </defs>

        <!-- Base Background -->
        <rect width="1200" height="630" fill="#09090b" />
        
        <!-- Subtle Grid Pattern -->
        <rect width="1200" height="630" fill="url(#grid)" />

        <!-- Radial Ambient Glow -->
        <rect width="1200" height="630" fill="url(#glow)" />

        <!-- Border Frame -->
        <rect x="20" y="20" width="1160" height="590" rx="20" fill="none" stroke="#27272a" stroke-width="2" />

        <!-- Header / Logo & Domain -->
        <g transform="translate(80, 80)">
          <!-- App Logo Icon Box -->
          <rect width="52" height="52" rx="12" fill="#18181b" stroke="#27272a" stroke-width="1.5" />
          <text x="26" y="34" fill="#f4f4f5" font-family="monospace, monospace" font-size="20" font-weight="bold" text-anchor="middle">${escapeXml(item.toolIcon)}</text>
          
          <!-- Site Brand Name -->
          <text x="70" y="34" fill="#fafafa" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="700">JSON to Converter</text>
          
          <!-- Domain badge -->
          <text x="1040" y="34" fill="#71717a" font-family="monospace, monospace" font-size="16" font-weight="500" text-anchor="end">jsontoconverter.com</text>
        </g>

        <!-- Category / Badge Pill -->
        <g transform="translate(80, 175)">
          <rect width="360" height="34" rx="17" fill="#18181b" stroke="${item.badgeColor}" stroke-width="1.5" stroke-opacity="0.5" />
          <circle cx="20" cy="17" r="5" fill="${item.badgeColor}" />
          <text x="36" y="22" fill="#e4e4e7" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">${escapeXml(item.badge)}</text>
        </g>

        <!-- Main Title -->
        <text x="80" y="275" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="800" letter-spacing="-1">
          ${escapeXml(item.title)}
        </text>

        <!-- Subtitle / Description -->
        <text x="80" y="335" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="400">
          ${escapeXml(item.subtitle)}
        </text>

        <!-- Decorative Divider -->
        <line x1="80" y1="440" x2="1120" y2="440" stroke="#27272a" stroke-width="1.5" />

        <!-- Feature Tags -->
        ${tagsXml}
      </svg>
    `;

    const outPath = path.join(imagesDir, item.filename);
    await sharp(Buffer.from(svg))
      .png({ quality: 95, compressionLevel: 8 })
      .toFile(outPath);

    console.log(`✓ Generated ${item.filename} (1200x630)`);
  }

  console.log('All OG images generated successfully!');
}

generateImages().catch(err => {
  console.error('Error generating images:', err);
  process.exit(1);
});
