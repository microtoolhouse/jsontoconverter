import { describe, it, expect } from "vitest";
import { inferFromSamples } from "../../src/lib/inference/mergeSamples";
import { generateZod } from "../../src/lib/generators/zod/generateZod";
import { validateSamples } from "../../src/lib/validation/validateSamples";

describe("Zod 4 Schema Generator & Runtime Validator", () => {
  it("generates expected Zod 4 schema and inferred type", () => {
    const input = {
      id: 101,
      name: "Ranjan",
      email: "ranjan@example.com",
      active: true,
    };

    const { rootNode } = inferFromSamples([input]);
    const { code } = generateZod(rootNode, {
      rootName: "User",
      includeComments: false,
    });

    expect(code).toContain('import { z } from "zod";');
    expect(code).toContain("export const UserSchema = z.object({");
    expect(code).toContain("id: z.number(),");
    expect(code).toContain("name: z.string(),");
    expect(code).toContain("active: z.boolean(),");
    expect(code).toContain("export type User = z.infer<typeof UserSchema>;");
  });

  it("handles optional and nullable fields in Zod", () => {
    const sample1 = { phone: "123456" };
    const sample2 = { phone: null };
    const sample3 = {};

    const { rootNode } = inferFromSamples([sample1, sample2, sample3]);
    const { code } = generateZod(rootNode, {
      rootName: "Profile",
      includeComments: false,
    });

    // In Zod: .nullable().optional()
    expect(code).toContain("phone: z.string().nullable().optional(),");
  });

  it("supports strictness configuration", () => {
    const sample = { id: 1 };
    const { rootNode } = inferFromSamples([sample]);
    const { code } = generateZod(rootNode, {
      rootName: "StrictModel",
      strictness: "strict",
      includeComments: false,
    });

    expect(code).toContain("}).strict();");
  });

  it("validates samples at runtime in-memory without eval", () => {
    const sampleValid = {
      name: "Valid Sample",
      data: { id: 1, name: "Alice", email: "alice@example.com" },
    };
    const sampleInvalid = {
      name: "Invalid Sample",
      data: { id: "not-a-number", name: "Bob", email: "bob@example.com" },
    };

    const { rootNode } = inferFromSamples([sampleValid.data]);
    const summary = validateSamples([sampleValid, sampleInvalid], rootNode);

    expect(summary.totalSamples).toBe(2);
    expect(summary.validSamples).toBe(1);
    expect(summary.failedSamples).toBe(1);

    const failed = summary.results.find((r) => !r.valid);
    expect(failed).toBeDefined();
    expect(failed?.errors.length).toBeGreaterThan(0);
    expect(failed?.errors[0].path).toBe("id");
  });
});
