import { describe, it, expect } from "vitest";
import Papa from "papaparse";
import { convertJsonToCsv } from "../../src/lib/csv/jsonToCsv";
import { isLegitimateNumber, sanitizeFormulaInjection } from "../../src/lib/csv/escapeCsvValue";

describe("JSON to CSV Engine (30+ Verification Cases)", () => {
  // Case 1: Array of objects
  it("Case 1: converts standard array of objects", () => {
    const data = [
      { id: 1, name: "Ranjan" },
      { id: 2, name: "Aman" },
    ];
    const { csv, headers, stats } = convertJsonToCsv(data);
    expect(headers).toEqual(["id", "name"]);
    expect(stats.totalRecords).toBe(2);
    expect(csv).toContain("1,Ranjan");
    expect(csv).toContain("2,Aman");
  });

  // Case 2: Single object
  it("Case 2: converts a single object to 1 row", () => {
    const data = { id: 101, username: "dev" };
    const { headers, previewRows, stats } = convertJsonToCsv(data);
    expect(headers).toEqual(["id", "username"]);
    expect(stats.totalRecords).toBe(1);
    expect(previewRows[0]).toEqual(["101", "dev"]);
  });

  // Case 3: Primitive array
  it("Case 3: converts array of primitives to 'value' column", () => {
    const data = ["apple", "banana", "cherry"];
    const { headers, stats, csv } = convertJsonToCsv(data);
    expect(headers).toEqual(["value"]);
    expect(stats.totalRecords).toBe(3);
    expect(csv).toContain("banana");
  });

  // Case 4: Mixed root arrays
  it("Case 4: handles mixed arrays of objects and primitives", () => {
    const data = [{ name: "Object 1" }, "primitive item"];
    const { stats } = convertJsonToCsv(data);
    expect(stats.totalRecords).toBe(2);
  });

  // Case 5: Nested objects flattening
  it("Case 5: flattens nested objects with dot notation", () => {
    const data = [
      {
        id: 1,
        name: "Ranjan",
        address: {
          city: "Mumbai",
          country: "India",
        },
      },
    ];
    const { csv, headers } = convertJsonToCsv(data);
    expect(headers).toEqual(["id", "name", "address.city", "address.country"]);
    expect(csv).toContain("1,Ranjan,Mumbai,India");
  });

  // Case 6: Nested arrays preserved as JSON strings
  it("Case 6: preserves nested arrays as JSON strings without creating duplicate rows", () => {
    const data = [{ id: 1, tags: ["frontend", "astro", "typescript"] }];
    const { csv, stats } = convertJsonToCsv(data);
    expect(stats.totalRecords).toBe(1);
    expect(csv).toContain('"[""frontend"",""astro"",""typescript""]"');
  });

  // Case 7: Heterogeneous object structures
  it("Case 7: unions columns in first-appearance order for heterogeneous shapes", () => {
    const data = [
      { a: 1, b: 2 },
      { b: 20, c: 30, d: 40 },
      { e: 50 },
    ];
    const { headers } = convertJsonToCsv(data);
    expect(headers).toEqual(["a", "b", "c", "d", "e"]);
  });

  // Case 8: Missing fields produce empty cells
  it("Case 8: creates empty cells for missing properties", () => {
    const data = [
      { id: 1, email: "test@example.com" },
      { id: 2 },
    ];
    const { csv } = convertJsonToCsv(data);
    expect(csv).toContain("2,");
  });

  // Case 9: Null values handled as empty cell or literal 'null'
  it("Case 9: respects nullAsEmpty toggle", () => {
    const data = [{ id: 1, note: null }];
    const defaultRes = convertJsonToCsv(data, { nullAsEmpty: true });
    expect(defaultRes.csv).toContain("1,");

    const literalRes = convertJsonToCsv(data, { nullAsEmpty: false });
    expect(literalRes.csv).toContain("1,null");
  });

  // Case 10: Empty objects
  it("Case 10: handles empty objects without crashing", () => {
    const data = [{}, {}];
    const { stats } = convertJsonToCsv(data);
    expect(stats.totalRecords).toBe(2);
  });

  // Case 11: Empty array
  it("Case 11: handles empty array cleanly", () => {
    const { stats } = convertJsonToCsv([]);
    expect(stats.totalRecords).toBe(0);
    expect(stats.status).toBe("warning");
  });

  // Case 12: Commas inside values are quoted
  it("Case 12: wraps values with commas in double quotes", () => {
    const data = [{ text: "Hello, World" }];
    const { csv } = convertJsonToCsv(data);
    expect(csv).toContain('"Hello, World"');
  });

  // Case 13: Double quotes inside values are escaped as double-quotes ("")
  it("Case 13: escapes double quotes by doubling them", () => {
    const data = [{ quote: 'He said "Hello"' }];
    const { csv } = convertJsonToCsv(data);
    expect(csv).toContain('"He said ""Hello"""');
  });

  // Case 14: Newlines in values are quoted
  it("Case 14: preserves newlines inside quoted cells", () => {
    const data = [{ multiline: "Line 1\nLine 2" }];
    const { csv } = convertJsonToCsv(data);
    expect(csv).toContain('"Line 1\nLine 2"');
  });

  // Case 15: Unicode multilingual text and emojis
  it("Case 15: preserves unicode characters and emojis", () => {
    const data = [
      { language: "Japanese", text: "こんにちは" },
      { language: "Hindi", text: "नमस्ते दुनिया" },
      { language: "Emoji", text: "🚀✨⚡" },
    ];
    const { csv } = convertJsonToCsv(data);
    expect(csv).toContain("こんにちは");
    expect(csv).toContain("नमस्ते दुनिया");
    expect(csv).toContain("🚀✨⚡");
  });

  // Case 16: Custom delimiter
  it("Case 16: supports custom delimiter like pipe (|)", () => {
    const data = [{ a: 1, b: 2 }];
    const { csv } = convertJsonToCsv(data, { delimiter: "|" });
    expect(csv).toContain("a|b");
    expect(csv).toContain("1|2");
  });

  // Case 17: Tab delimiter (TSV)
  it("Case 17: supports tab delimiter", () => {
    const data = [{ col1: "val1", col2: "val2" }];
    const { csv } = convertJsonToCsv(data, { delimiter: "\t" });
    expect(csv).toContain("col1\tcol2");
    expect(csv).toContain("val1\tval2");
  });

  // Case 18: Semicolon delimiter (European Excel)
  it("Case 18: supports semicolon delimiter", () => {
    const data = [{ num: "1,5", name: "Item" }];
    const { csv } = convertJsonToCsv(data, { delimiter: ";" });
    expect(csv).toContain("num;name");
    expect(csv).toContain("1,5;Item");
  });

  // Case 19: Headers disabled
  it("Case 19: allows omitting header row", () => {
    const data = [{ a: 10, b: 20 }];
    const { csv } = convertJsonToCsv(data, { includeHeaders: false });
    expect(csv.startsWith("10,20")).toBe(true);
    expect(csv).not.toContain("a,b");
  });

  // Case 20: UTF-8 BOM toggle for Excel
  it("Case 20: prepends UTF-8 BOM when enabled", () => {
    const data = [{ test: "data" }];
    const { csv } = convertJsonToCsv(data, { includeBom: true });
    expect(csv.startsWith("\uFEFF")).toBe(true);
  });

  // Case 21: CRLF line endings
  it("Case 21: produces CRLF line endings when specified", () => {
    const data = [{ a: 1 }, { a: 2 }];
    const { csv } = convertJsonToCsv(data, { lineEnding: "crlf" });
    expect(csv).toContain("\r\n");
  });

  // Case 22: LF line endings
  it("Case 22: produces LF line endings when specified", () => {
    const data = [{ a: 1 }, { a: 2 }];
    const { csv } = convertJsonToCsv(data, { lineEnding: "lf" });
    expect(csv).not.toContain("\r\n");
    expect(csv).toContain("\n");
  });

  // Case 23: Disabling nested flattening keeps JSON string in cell
  it("Case 23: disables nested flattening when option is false", () => {
    const data = [{ id: 1, details: { active: true, count: 5 } }];
    const { csv, headers } = convertJsonToCsv(data, { flattenNested: false });
    expect(headers).toEqual(["id", "details"]);
    expect(csv).toContain('"{""active"":true,""count"":5}"');
  });

  // Case 24: Formula injection protection with '='
  it("Case 24: escapes formula starting with '='", () => {
    const data = [{ formula: "=cmd|' /C calc'!A0" }];
    const { csv } = convertJsonToCsv(data, { formulaProtection: true });
    expect(csv).toContain("'=cmd|' /C calc'!A0");
  });

  // Case 25: Formula injection protection with '+'
  it("Case 25: escapes formula text starting with '+'", () => {
    const data = [{ attack: "+1234567890@bad.com" }];
    const { csv } = convertJsonToCsv(data, { formulaProtection: true });
    expect(csv).toContain("'+1234567890@bad.com");
  });

  // Case 26: Formula injection protection with '@'
  it("Case 26: escapes text starting with '@'", () => {
    const data = [{ handle: "@username_leak" }];
    const { csv } = convertJsonToCsv(data, { formulaProtection: true });
    expect(csv).toContain("'@username_leak");
  });

  // Case 27: Legitimate negative numbers are NOT corrupted
  it("Case 27: does NOT corrupt legitimate negative numbers", () => {
    expect(isLegitimateNumber("-42")).toBe(true);
    expect(isLegitimateNumber("-0.054")).toBe(true);
    expect(isLegitimateNumber("-1.2e-4")).toBe(true);
    expect(sanitizeFormulaInjection("-42")).toBe("-42");
    expect(sanitizeFormulaInjection("-0.054")).toBe("-0.054");

    const data = [{ balance: -1500.5, temp: -5 }];
    const { csv } = convertJsonToCsv(data, { formulaProtection: true });
    expect(csv).toContain("-1500.5,-5");
    expect(csv).not.toContain("'-1500.5");
  });

  // Case 28: Legitimate positive numbers with leading '+'
  it("Case 28: recognizes positive numbers correctly", () => {
    expect(isLegitimateNumber("+12.5")).toBe(true);
    expect(sanitizeFormulaInjection("+12.5")).toBe("+12.5");
  });

  // Case 29: Large datasets (1000 records)
  it("Case 29: processes large datasets accurately", () => {
    const largeList = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      title: `Task #${i + 1}`,
      completed: i % 2 === 0,
    }));
    const { stats, previewRows } = convertJsonToCsv(largeList, { previewRowLimit: 25 });
    expect(stats.totalRecords).toBe(1000);
    expect(stats.previewedRows).toBe(25);
    expect(previewRows).toHaveLength(25);
  });

  // Case 30: Deep nesting flattening
  it("Case 30: handles deep nesting up to max depth", () => {
    const data = [{ a: { b: { c: { d: "deep value" } } } }];
    const { headers, csv } = convertJsonToCsv(data);
    expect(headers).toContain("a.b.c.d");
    expect(csv).toContain("deep value");
  });

  // Case 31: Verification with PapaParse for RFC 4180 parsing compliance
  it("Case 31: verifies serialized CSV parses back identically with PapaParse", () => {
    const original = [
      { id: 1, name: "Alice, Bob", notes: 'Said "Hi"\nSecond line' },
      { id: 2, name: "Charlie", notes: "Simple" },
    ];
    const { csv } = convertJsonToCsv(original, { formulaProtection: false });
    const parsed = Papa.parse<{ id: string; name: string; notes: string }>(csv, {
      header: true,
      skipEmptyLines: true,
    });

    expect(parsed.errors).toHaveLength(0);
    expect(parsed.data[0].id).toBe("1");
    expect(parsed.data[0].name).toBe("Alice, Bob");
    expect(parsed.data[0].notes).toBe('Said "Hi"\nSecond line');
  });
});
