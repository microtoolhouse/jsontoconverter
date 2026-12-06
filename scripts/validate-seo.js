import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');

const pages = [
  { file: 'index.html', route: '/', expectedSchemas: ['WebSite', 'Organization', 'FAQPage'] },
  { file: 'json-to-typescript/index.html', route: '/json-to-typescript/', expectedSchemas: ['SoftwareApplication', 'BreadcrumbList', 'FAQPage'] },
  { file: 'json-to-zod/index.html', route: '/json-to-zod/', expectedSchemas: ['SoftwareApplication', 'BreadcrumbList', 'FAQPage'] },
  { file: 'json-to-csv/index.html', route: '/json-to-csv/', expectedSchemas: ['SoftwareApplication', 'BreadcrumbList', 'FAQPage'] },
  { file: 'guides/json-to-typescript/index.html', route: '/guides/json-to-typescript/', expectedSchemas: ['TechArticle', 'BreadcrumbList'] },
  { file: 'guides/json-to-zod/index.html', route: '/guides/json-to-zod/', expectedSchemas: ['TechArticle', 'BreadcrumbList'] },
  { file: 'guides/json-to-csv/index.html', route: '/guides/json-to-csv/', expectedSchemas: ['TechArticle', 'BreadcrumbList'] },
  { file: 'guides/optional-vs-nullable/index.html', route: '/guides/optional-vs-nullable/', expectedSchemas: ['TechArticle', 'BreadcrumbList'] },
  { file: 'about/index.html', route: '/about/', expectedSchemas: ['BreadcrumbList'] },
  { file: 'contact/index.html', route: '/contact/', expectedSchemas: ['BreadcrumbList'] },
  { file: 'privacy/index.html', route: '/privacy/', expectedSchemas: ['BreadcrumbList'] },
  { file: 'terms/index.html', route: '/terms/', expectedSchemas: ['BreadcrumbList'] },
  { file: '404.html', route: '/404.html', expectedNoIndex: true, expectedRobots: 'noindex, follow', allowNoCanonical: true },
  { file: '500.html', route: '/500.html', expectedNoIndex: true, expectedRobots: 'noindex, nofollow' },
];

function extractTag(html, regex) {
  const match = html.match(regex);
  return match ? match[1].trim() : null;
}

function extractAll(html, regex) {
  const matches = [];
  let m;
  while ((m = regex.exec(html)) !== null) {
    matches.push(m[1].trim());
  }
  return matches;
}

const titles = new Set();
const descriptions = new Set();
const canonicals = new Set();
let hasErrors = false;

console.log('='.repeat(80));
console.log('TECHNICAL SEO INFRASTRUCTURE AUDIT REPORT');
console.log('Domain: https://jsontoconverter.com');
console.log('='.repeat(80));

// 1. Validate robots.txt
const robotsPath = path.join(distDir, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  console.error('❌ robots.txt missing in dist directory!');
  hasErrors = true;
} else {
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  console.log('Checking robots.txt...');
  if (!robotsContent.includes('Allow: /')) {
    console.error('❌ robots.txt does not contain "Allow: /"');
    hasErrors = true;
  }
  if (!robotsContent.includes('Sitemap: https://jsontoconverter.com/sitemap-index.xml')) {
    console.error('❌ robots.txt does not point to https://jsontoconverter.com/sitemap-index.xml');
    hasErrors = true;
  }
  console.log('  ✓ robots.txt verified');
}

// 2. Validate Sitemap Index and Sitemap Files
const sitemapIndexPath = path.join(distDir, 'sitemap-index.xml');
const sitemap0Path = path.join(distDir, 'sitemap-0.xml');

if (!fs.existsSync(sitemapIndexPath)) {
  console.error('❌ sitemap-index.xml missing in dist directory!');
  hasErrors = true;
} else {
  const sitemapIndexContent = fs.readFileSync(sitemapIndexPath, 'utf8');
  console.log('Checking sitemap-index.xml...');
  if (!sitemapIndexContent.includes('https://jsontoconverter.com/sitemap-0.xml')) {
    console.error('❌ sitemap-index.xml does not reference sitemap-0.xml!');
    hasErrors = true;
  }
  console.log('  ✓ sitemap-index.xml verified');
}

if (!fs.existsSync(sitemap0Path)) {
  console.error('❌ sitemap-0.xml missing in dist directory!');
  hasErrors = true;
} else {
  const sitemap0Content = fs.readFileSync(sitemap0Path, 'utf8');
  console.log('Checking sitemap-0.xml entries...');

  const sitemapUrls = extractAll(sitemap0Content, /<loc>([^<]+)<\/loc>/gi);
  console.log(`  Found ${sitemapUrls.length} URLs in sitemap-0.xml`);

  // Ensure 404 and 500 are NOT in sitemap
  if (sitemap0Content.includes('404')) {
    console.error('❌ 404 page is present in sitemap!');
    hasErrors = true;
  }
  if (sitemap0Content.includes('500')) {
    console.error('❌ 500 page is present in sitemap!');
    hasErrors = true;
  }

  // Ensure all 12 indexable pages are in sitemap
  const requiredRoutes = [
    'https://jsontoconverter.com/',
    'https://jsontoconverter.com/json-to-typescript/',
    'https://jsontoconverter.com/json-to-zod/',
    'https://jsontoconverter.com/json-to-csv/',
    'https://jsontoconverter.com/guides/json-to-typescript/',
    'https://jsontoconverter.com/guides/json-to-zod/',
    'https://jsontoconverter.com/guides/json-to-csv/',
    'https://jsontoconverter.com/guides/optional-vs-nullable/',
    'https://jsontoconverter.com/about/',
    'https://jsontoconverter.com/contact/',
    'https://jsontoconverter.com/privacy/',
    'https://jsontoconverter.com/terms/',
  ];

  for (const reqUrl of requiredRoutes) {
    if (!sitemapUrls.includes(reqUrl)) {
      console.error(`❌ Missing URL in sitemap: ${reqUrl}`);
      hasErrors = true;
    }
  }
  console.log('  ✓ All 12 public landing pages present in sitemap-0.xml');
}

// 3. Validate Cloudflare Pages Configuration Files (_redirects & _headers)
const redirectsPath = path.join(distDir, '_redirects');
if (!fs.existsSync(redirectsPath)) {
  console.error('❌ _redirects missing in dist directory!');
  hasErrors = true;
} else {
  const content = fs.readFileSync(redirectsPath, 'utf8');
  if (!content.includes('/sitemap.xml /sitemap-index.xml 301')) {
    console.error('❌ _redirects missing legacy sitemap redirect!');
    hasErrors = true;
  }
  console.log('  ✓ _redirects verified');
}

const headersPath = path.join(distDir, '_headers');
if (!fs.existsSync(headersPath)) {
  console.error('❌ _headers missing in dist directory!');
  hasErrors = true;
} else {
  const content = fs.readFileSync(headersPath, 'utf8');
  if (!content.includes('X-Content-Type-Options: nosniff') || !content.includes('X-Frame-Options: DENY')) {
    console.error('❌ _headers missing critical security headers!');
    hasErrors = true;
  }
  console.log('  ✓ _headers verified');
}

console.log('-'.repeat(80));
console.log('PAGE AUDIT:');

// 4. Validate Every Individual Page
for (const p of pages) {
  const filePath = path.join(distDir, p.file);
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`);
    hasErrors = true;
    continue;
  }

  const html = fs.readFileSync(filePath, 'utf8');

  // Title
  const title = extractTag(html, /<title[^>]*>([^<]+)<\/title>/i);
  if (!title) {
    console.error(`❌ [${p.route}] Missing <title> tag!`);
    hasErrors = true;
  } else {
    if (titles.has(title)) {
      console.error(`❌ [${p.route}] Duplicate title detected: "${title}"`);
      hasErrors = true;
    }
    titles.add(title);
  }

  // Meta Description
  const description = extractTag(html, /<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
  if (!description) {
    console.error(`❌ [${p.route}] Missing meta description!`);
    hasErrors = true;
  } else {
    if (descriptions.has(description)) {
      console.error(`❌ [${p.route}] Duplicate description detected: "${description}"`);
      hasErrors = true;
    }
    descriptions.add(description);
  }

  // Canonical URL
  const canonical = extractTag(html, /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (p.allowNoCanonical && !canonical) {
    // 404 without canonical is compliant
  } else if (!canonical) {
    console.error(`❌ [${p.route}] Missing canonical URL!`);
    hasErrors = true;
  } else {
    if (!canonical.startsWith('https://jsontoconverter.com')) {
      console.error(`❌ [${p.route}] Canonical URL does not start with https://jsontoconverter.com: ${canonical}`);
      hasErrors = true;
    }
    // Prevent canonicalizing error pages to home
    if ((p.route === '/404.html' || p.route === '/500.html') && canonical === 'https://jsontoconverter.com/') {
      console.error(`❌ [${p.route}] Error page must not canonicalize to homepage!`);
      hasErrors = true;
    }
    if (canonicals.has(canonical)) {
      console.error(`❌ [${p.route}] Duplicate canonical URL detected: ${canonical}`);
      hasErrors = true;
    }
    canonicals.add(canonical);
  }

  // Robots
  const robots = extractTag(html, /<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  if (p.expectedRobots) {
    if (robots !== p.expectedRobots) {
      console.error(`❌ [${p.route}] Robots tag mismatch! Expected "${p.expectedRobots}", got "${robots}"`);
      hasErrors = true;
    }
  } else if (p.expectedNoIndex) {
    if (!robots || !robots.includes('noindex')) {
      console.error(`❌ [${p.route}] Expected noindex directive on error page!`);
      hasErrors = true;
    }
  } else {
    if (robots && robots.includes('noindex')) {
      console.error(`❌ [${p.route}] Accidental noindex directive on indexable page!`);
      hasErrors = true;
    }
    if (!robots || !robots.includes('index')) {
      console.error(`❌ [${p.route}] Missing index directive in robots tag: ${robots}`);
      hasErrors = true;
    }
  }

  // Open Graph
  const ogTitle = extractTag(html, /<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
  const ogDesc = extractTag(html, /<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i);
  const ogUrl = extractTag(html, /<meta\s+property=["']og:url["']\s+content=["']([^"']+)["']/i);
  const ogImage = extractTag(html, /<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
  const ogSiteName = extractTag(html, /<meta\s+property=["']og:site_name["']\s+content=["']([^"']+)["']/i);
  const ogLocale = extractTag(html, /<meta\s+property=["']og:locale["']\s+content=["']([^"']+)["']/i);

  if (!ogTitle || !ogDesc || !ogUrl || !ogImage || !ogSiteName || !ogLocale) {
    console.error(`❌ [${p.route}] Incomplete Open Graph meta tags!`);
    hasErrors = true;
  }

  // Verify OG image file exists on disk
  if (ogImage) {
    const relImagePath = ogImage.replace('https://jsontoconverter.com/', '');
    const imgDiskPath = path.join(distDir, relImagePath);
    if (!fs.existsSync(imgDiskPath)) {
      console.error(`❌ [${p.route}] OG image not found in dist: ${imgDiskPath}`);
      hasErrors = true;
    }
  }

  // Twitter Card
  const twitterCard = extractTag(html, /<meta\s+name=["']twitter:card["']\s+content=["']([^"']+)["']/i);
  const twitterTitle = extractTag(html, /<meta\s+name=["']twitter:title["']\s+content=["']([^"']+)["']/i);
  const twitterDesc = extractTag(html, /<meta\s+name=["']twitter:description["']\s+content=["']([^"']+)["']/i);
  const twitterImage = extractTag(html, /<meta\s+name=["']twitter:image["']\s+content=["']([^"']+)["']/i);

  if (twitterCard !== 'summary_large_image' || !twitterTitle || !twitterDesc || !twitterImage) {
    console.error(`❌ [${p.route}] Incomplete or invalid Twitter card meta tags!`);
    hasErrors = true;
  }

  // Structured Data (JSON-LD)
  const jsonLdBlocks = extractAll(html, /<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  if (p.expectedSchemas && p.expectedSchemas.length > 0) {
    if (jsonLdBlocks.length === 0) {
      console.error(`❌ [${p.route}] Missing JSON-LD structured data block!`);
      hasErrors = true;
    } else {
      let parsedSchemas = [];
      for (const block of jsonLdBlocks) {
        try {
          const parsed = JSON.parse(block);
          if (parsed['@graph']) {
            parsedSchemas.push(...parsed['@graph']);
          } else {
            parsedSchemas.push(parsed);
          }
        } catch (e) {
          console.error(`❌ [${p.route}] Invalid JSON in application/ld+json: ${e.message}`);
          hasErrors = true;
        }
      }

      const typesFound = parsedSchemas.map(s => s['@type']);
      for (const expected of p.expectedSchemas) {
        if (!typesFound.includes(expected)) {
          console.error(`❌ [${p.route}] Expected Schema.org type "${expected}" not found! Found: [${typesFound.join(', ')}]`);
          hasErrors = true;
        }
      }
    }
  }

  console.log(`✅ [${p.route.padEnd(30)}] Title (${title.length}c) | Desc (${description.length}c) | Robots: "${robots}" | Canonical: ${canonical ? 'OK' : 'None (404 compliant)'}`);
}

console.log('='.repeat(80));
if (hasErrors) {
  console.error('❌ TECHNICAL SEO AUDIT FAILED!');
  process.exit(1);
} else {
  console.log('🎉 ALL 14 PAGES & TECHNICAL ASSETS PASSED THE AUDIT WITH ZERO ERRORS!');
  console.log(`Total unique titles: ${titles.size}`);
  console.log(`Total unique descriptions: ${descriptions.size}`);
}
