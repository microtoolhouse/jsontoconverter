import { describe, it, expect } from "vitest";
import { parseJson, getLineAndColumn } from "../../src/lib/parser/parseJson";

describe("JSON Parser & Validator", () => {
  it("parses valid JSON object", () => {
    const input = '{"name": "Ranjan", "role": "engineer", "active": true}';
    const res = parseJson(input);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toEqual({ name: "Ranjan", role: "engineer", active: true });
    }
  });

  it("parses valid JSON array", () => {
    const input = '[1, 2, "three", {"four": 4}]';
    const res = parseJson(input);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(4);
    }
  });

  it("parses primitive JSON values", () => {
    expect(parseJson("42").success).toBe(true);
    expect(parseJson('"hello"').success).toBe(true);
    expect(parseJson("true").success).toBe(true);
    expect(parseJson("null").success).toBe(true);
  });

  it("returns error for empty input when not allowed", () => {
    const res = parseJson("   ");
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.message).toContain("empty");
    }
  });

  it("identifies line and column on syntax errors", () => {
    const malformed = '{\n  "name": "Ranjan",\n  "age": \n}';
    const res = parseJson(malformed);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.line).toBeDefined();
      expect(res.column).toBeDefined();
    }
  });

  it("enforces maximum byte size limit", () => {
    const smallLimitOptions = { maxSizeBytes: 20 };
    const longString = JSON.stringify({ longKey: "This payload exceeds twenty bytes easily." });
    const res = parseJson(longString, smallLimitOptions);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.message).toContain("exceeds maximum allowed limit");
    }
  });

  it("correctly computes line and column for offset", () => {
    const text = "abc\ndefgh\nij";
    const loc = getLineAndColumn(text, 6); // at 'f' (line 2, col 3)
    expect(loc.line).toBe(2);
    expect(loc.column).toBe(3);
    expect(loc.snippet).toContain("2 | defgh");
  });
});
