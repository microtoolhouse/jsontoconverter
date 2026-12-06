import { describe, it, expect } from "vitest";
import { inferFromSamples } from "../../src/lib/inference/mergeSamples";
import { generateTypeScript } from "../../src/lib/generators/typescript/generateTypes";

describe("TypeScript Generator", () => {
  it("generates expected interface matching user prompt requirement", () => {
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

    const { rootNode } = inferFromSamples([sample1, sample2]);
    const { code } = generateTypeScript(rootNode, {
      rootName: "User",
      declarationType: "interface",
      includeComments: false,
    });

    expect(code).toContain("export interface User {");
    expect(code).toContain("id: number;");
    expect(code).toContain("name: string;");
    expect(code).toContain("email?: string;");
    expect(code).toContain("phone?: string;");
    expect(code).toContain("active: boolean;");
  });

  it("handles optional and nullable properties simultaneously: phone?: string | null;", () => {
    // sample 1: phone is string
    const sample1 = { phone: "123456" };
    // sample 2: phone is null
    const sample2 = { phone: null };
    // sample 3: phone is missing
    const sample3 = {};

    const { rootNode } = inferFromSamples([sample1, sample2, sample3]);
    const { code } = generateTypeScript(rootNode, {
      rootName: "Contact",
      includeComments: false,
    });

    expect(code).toContain("phone?: string | null;");
  });

  it("generates root arrays properly", () => {
    const data = [{ id: 1, title: "Post 1" }, { id: 2, title: "Post 2" }];
    const { rootNode } = inferFromSamples([data]);

    const { code } = generateTypeScript(rootNode, {
      rootName: "PostsResponse",
      declarationType: "type",
    });

    expect(code).toContain("type PostsResponse = PostsResponseItem[];");
    expect(code).toContain("type PostsResponseItem = {");
    expect(code).toContain("id: number;");
    expect(code).toContain("title: string;");
  });

  it("quotes invalid identifiers and keywords", () => {
    const sample = {
      "content-type": "application/json",
      default: true,
      "123order": 99,
    };

    const { rootNode } = inferFromSamples([sample]);
    const { code } = generateTypeScript(rootNode, { rootName: "Config" });

    expect(code).toContain('"content-type": string;');
    expect(code).toContain('"default": boolean;');
    expect(code).toContain('"123order": number;');
  });

  it("supports readonly modifier", () => {
    const sample = { id: 100, name: "Admin" };
    const { rootNode } = inferFromSamples([sample]);
    const { code } = generateTypeScript(rootNode, {
      rootName: "Role",
      readonlyProps: true,
      includeComments: false,
    });

    expect(code).toContain("readonly id: number;");
    expect(code).toContain("readonly name: string;");
  });
});
