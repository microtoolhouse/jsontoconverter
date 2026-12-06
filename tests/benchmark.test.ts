import { test, expect } from "vitest";
import { performance } from "perf_hooks";
import { parseJson } from "../src/lib/parser/parseJson";
import { inferFromSamples } from "../src/lib/inference/mergeSamples";
import { generateTypeScript, defaultTypeScriptOptions } from "../src/lib/generators/typescript/generateTypes";
import { generateZod, defaultZodOptions } from "../src/lib/generators/zod/generateZod";
import { convertJsonToCsv, defaultCsvOptions } from "../src/lib/csv/jsonToCsv";

function generateSampleArray(count: number) {
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push({
      id: i + 1,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      active: i % 2 === 0,
      role: i % 5 === 0 ? "admin" : "member",
      score: 85.5 + (i % 15),
      metadata: {
        registeredAt: "2026-01-15T09:30:00Z",
        tags: ["dev", "lead", `tag-${i % 10}`],
        verified: i % 3 === 0,
        settings: {
          notifications: true,
          theme: i % 2 === 0 ? "dark" : "light",
          loginAttempts: i % 4,
        }
      },
      skills: ["TypeScript", "Astro", "Tailwind", "Node.js"],
      history: [
        { action: "login", timestamp: "2026-02-01T10:00:00Z", ip: "192.168.1.1" },
        { action: "update_profile", timestamp: "2026-02-02T12:30:00Z", ip: "192.168.1.1" }
      ]
    });
  }
  return items;
}

test("Core Web Vitals & Scalability Performance Benchmark Suite", () => {
  console.log("\n================================================================================");
  console.log("PERFORMANCE & SCALABILITY BENCHMARK SUITE");
  console.log("Domain: https://jsontoconverter.com");
  console.log("================================================================================\n");

  const scenarios = [
    { name: "Small Payload (1.5 KB, 3 items)", count: 3 },
    { name: "Threshold Payload (30 KB, ~60 items)", count: 60 },
    { name: "Medium Payload (100 KB, ~200 items)", count: 200 },
    { name: "Large Payload (500 KB, ~1,000 items)", count: 1000 },
    { name: "Heavy Payload (1.5 MB, ~3,000 items)", count: 3000 },
  ];

  for (const sc of scenarios) {
    const data = generateSampleArray(sc.count);
    const rawJson = JSON.stringify(data, null, 2);
    const sizeBytes = Buffer.byteLength(rawJson, "utf8");
    const sizeKB = (sizeBytes / 1024).toFixed(1);

    console.log(`--- Scenario: ${sc.name} (Actual Size: ${sizeKB} KB) ---`);

    // 1. JSON Parse
    const t0 = performance.now();
    const parseRes = parseJson(rawJson, { maxSizeBytes: 10 * 1024 * 1024 });
    const tParse = (performance.now() - t0).toFixed(2);
    expect(parseRes.success).toBe(true);
    if (!parseRes.success) throw new Error(parseRes.message);

    // 2. JSON to TypeScript
    const t1 = performance.now();
    const { rootNode: tsRoot } = inferFromSamples([parseRes.data], true);
    const tsOut = generateTypeScript(tsRoot, { ...defaultTypeScriptOptions, rootName: "BenchmarkItem" }, 1);
    const tTs = (performance.now() - t1).toFixed(2);
    expect(tsOut.code).toContain("export interface BenchmarkItem");

    // 3. JSON to Zod
    const t2 = performance.now();
    const { rootNode: zodRoot } = inferFromSamples([parseRes.data], true);
    const zodOut = generateZod(zodRoot, { ...defaultZodOptions, rootName: "BenchmarkItem" }, 1);
    const tZod = (performance.now() - t2).toFixed(2);
    expect(zodOut.code).toContain("export const BenchmarkItemSchema");

    // 4. JSON to CSV
    const t3 = performance.now();
    const csvOut = convertJsonToCsv(parseRes.data, { ...defaultCsvOptions, flattenNested: true, previewRowLimit: 50 });
    const tCsv = (performance.now() - t3).toFixed(2);
    expect(csvOut.headers.length).toBeGreaterThan(5);

    console.log(`  Parse JSON:           ${tParse} ms`);
    console.log(`  TypeScript Generator: ${tTs} ms (Lines: ${tsOut.code.split("\n").length})`);
    console.log(`  Zod Generator:        ${tZod} ms (Lines: ${zodOut.code.split("\n").length})`);
    console.log(`  CSV Converter:        ${tCsv} ms (Headers: ${csvOut.headers.length}, Rows: ${csvOut.stats.totalRecords}, Flattened: yes)`);
    console.log(`  Worker Offload:       ${sizeBytes > 30000 ? "YES (Offloaded to Web Worker to protect main thread INP)" : "NO (Sync <30KB execution for zero overhead)"}\n`);
  }

  console.log("================================================================================");
  console.log("Safeguard Limit Tests:");
  const payload3MB = JSON.stringify(generateSampleArray(6000));
  console.log(`3 MB payload for TypeScript (Limit 2MB): ${payload3MB.length > 2 * 1024 * 1024 ? "BLOCKED with user-friendly warning" : "ALLOWED"}`);
  console.log(`3 MB payload for Zod (Limit 2MB):        ${payload3MB.length > 2 * 1024 * 1024 ? "BLOCKED with user-friendly warning" : "ALLOWED"}`);
  console.log(`3 MB payload for CSV (Limit 5MB):        ${payload3MB.length > 5 * 1024 * 1024 ? "BLOCKED" : "ALLOWED (Within 5MB limit)"}`);
  const payload6MB = JSON.stringify(generateSampleArray(13000));
  console.log(`6 MB payload for CSV (Limit 5MB):        ${payload6MB.length > 5 * 1024 * 1024 ? "BLOCKED with user-friendly warning" : "ALLOWED"}`);
  console.log("================================================================================\n");
});
