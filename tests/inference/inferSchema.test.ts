import { describe, it, expect } from "vitest";
import { inferFromSamples } from "../../src/lib/inference/mergeSamples";
import { detectStringFormat } from "../../src/lib/inference/inferSchema";
import type { ObjectNode } from "../../src/types/schema";

describe("Schema Inference Engine", () => {
  it("detects string formats correctly", () => {
    expect(detectStringFormat("test@example.com")).toBe("email");
    expect(detectStringFormat("https://jsontoconverter.com")).toBe("url");
    expect(detectStringFormat("c9b8e90e-b816-4d92-a1b7-73d2a095ad18")).toBe("uuid");
    expect(detectStringFormat("2026-11-19T17:30:00Z")).toBe("iso-date");
    expect(detectStringFormat("plain string")).toBe("none");
  });

  it("merges multiple heterogeneous samples into optional/required fields", () => {
    const sample1 = {
      id: 1,
      name: "Ranjan",
      email: "ranjan@example.com",
      active: true,
    };
    const sample2 = {
      id: 2,
      name: "Aman",
      phone: "9876543210",
      active: false,
    };

    const { rootNode, report } = inferFromSamples([sample1, sample2]);
    expect(rootNode.kind).toBe("object");

    const obj = rootNode as ObjectNode;
    expect(obj.properties.id.isOptional).toBe(false);
    expect(obj.properties.name.isOptional).toBe(false);
    expect(obj.properties.active.isOptional).toBe(false);

    // email only in sample 1
    expect(obj.properties.email.isOptional).toBe(true);
    expect(obj.properties.email.sampleCount).toBe(1);

    // phone only in sample 2
    expect(obj.properties.phone.isOptional).toBe(true);
    expect(obj.properties.phone.sampleCount).toBe(1);

    expect(report.sampleCount).toBe(2);
    expect(report.requiredFields).toBe(3);
    expect(report.optionalFields).toBe(2);
  });

  it("distinguishes optional, nullable, and optional-nullable fields", () => {
    // sample 1: bio is string
    const sample1 = { bio: "software engineer", avatar: "img.png" };
    // sample 2: bio is null, avatar is null
    const sample2 = { bio: null, avatar: null };
    // sample 3: bio is missing, avatar is "avatar.png"
    const sample3 = { avatar: "avatar.png" };

    const { rootNode } = inferFromSamples([sample1, sample2, sample3]);
    const obj = rootNode as ObjectNode;

    // bio: missing in sample 3 (optional) AND null in sample 2 (nullable)
    expect(obj.properties.bio.isOptional).toBe(true);
    expect(obj.properties.bio.isNullable).toBe(true);

    // avatar: present in all 3 (required) AND null in sample 2 (nullable)
    expect(obj.properties.avatar.isOptional).toBe(false);
    expect(obj.properties.avatar.isNullable).toBe(true);
  });

  it("infers unions for mixed primitive types", () => {
    const sample1 = { value: 123 };
    const sample2 = { value: "abc" };

    const { rootNode } = inferFromSamples([sample1, sample2]);
    const obj = rootNode as ObjectNode;
    expect(obj.properties.value.node.kind).toBe("union");
  });

  it("handles empty arrays as unknown[]", () => {
    const sample = { tags: [] };
    const { rootNode } = inferFromSamples([sample]);
    const obj = rootNode as ObjectNode;
    expect(obj.properties.tags.node.kind).toBe("array");
    if (obj.properties.tags.node.kind === "array") {
      expect(obj.properties.tags.node.element.kind).toBe("primitive");
    }
  });
});
