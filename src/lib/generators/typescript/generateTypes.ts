import type {
  TypeScriptOptions,
  GeneratedResult,
} from "../../../types/generator";
import type { SchemaNode, ObjectNode } from "../../../types/schema";
import { formatPropertyKey, toPascalCase, TypeNameRegistry } from "./naming";
import { generateInferenceReport } from "../../inference/mergeSamples";

export const defaultTypeScriptOptions: TypeScriptOptions = {
  declarationType: "interface",
  rootName: "Root",
  exportDeclaration: true,
  readonlyProps: false,
  unknownFallback: "unknown",
  detectFormats: true,
  inlineNested: false,
  includeComments: false,
};

interface Declaration {
  name: string;
  code: string;
}

export function generateTypeScript(
  rootNode: SchemaNode,
  userOptions: Partial<TypeScriptOptions> = {},
  sampleCount: number = 1
): GeneratedResult {
  const options: TypeScriptOptions = {
    ...defaultTypeScriptOptions,
    ...userOptions,
  };

  const registry = new TypeNameRegistry();
  const declarations: Declaration[] = [];
  const exportPrefix = options.exportDeclaration ? "export " : "";
  const readonlyPrefix = options.readonlyProps ? "readonly " : "";
  const rootTypeName = registry.register(options.rootName || "Root");

  function renderType(
    node: SchemaNode,
    suggestedName: string,
    indent: string = "  "
  ): string {
    if (node.kind === "primitive") {
      if (node.type === "unknown") return options.unknownFallback;
      return node.type;
    }

    if (node.kind === "literal") {
      return JSON.stringify(node.value);
    }

    if (node.kind === "array") {
      const elementItemName = suggestedName.endsWith("s")
        ? suggestedName.slice(0, -1)
        : `${suggestedName}Item`;
      const elemType = renderType(node.element, elementItemName, indent);
      if (node.element.kind === "union") {
        return `(${elemType})[]`;
      }
      return `${elemType}[]`;
    }

    if (node.kind === "union") {
      const types = node.types.map((t: SchemaNode) =>
        renderType(t, suggestedName, indent)
      );
      return types.join(" | ");
    }

    if (node.kind === "object") {
      if (options.inlineNested && suggestedName !== rootTypeName) {
        return renderInlineObject(node, indent);
      }

      const typeName =
        suggestedName === rootTypeName
          ? rootTypeName
          : registry.register(suggestedName);

      // Check if already declared
      const existing = declarations.find((d) => d.name === typeName);
      if (existing) return typeName;

      // Render object properties
      const body = renderObjectProperties(node, typeName, indent);

      if (options.declarationType === "interface") {
        declarations.push({
          name: typeName,
          code: `${exportPrefix}interface ${typeName} {\n${body}\n}`,
        });
      } else {
        declarations.push({
          name: typeName,
          code: `${exportPrefix}type ${typeName} = {\n${body}\n};`,
        });
      }

      return typeName;
    }

    return options.unknownFallback;
  }

  function renderInlineObject(node: ObjectNode, indent: string): string {
    const keys = Object.keys(node.properties);
    if (keys.length === 0) {
      return `Record<string, ${options.unknownFallback}>`;
    }

    const nextIndent = indent + "  ";
    const lines: string[] = [];

    for (const [key, prop] of Object.entries(node.properties)) {
      const propKey = formatPropertyKey(key);
      const isOptional = prop.isOptional;
      const isNullable = prop.isNullable;
      const childTypeName = toPascalCase(key);

      let typeStr = renderType(prop.node, childTypeName, nextIndent);
      if (isNullable) {
        typeStr = `${typeStr} | null`;
      }

      const optMarker = isOptional ? "?" : "";
      lines.push(`${nextIndent}${readonlyPrefix}${propKey}${optMarker}: ${typeStr};`);
    }

    return `{\n${lines.join("\n")}\n${indent}}`;
  }

  function renderObjectProperties(
    node: ObjectNode,
    parentName: string,
    indent: string
  ): string {
    const keys = Object.keys(node.properties);
    if (keys.length === 0) {
      return `${indent}[key: string]: ${options.unknownFallback};`;
    }

    const lines: string[] = [];

    for (const [key, prop] of Object.entries(node.properties)) {
      const propKey = formatPropertyKey(key);
      const isOptional = prop.isOptional;
      const isNullable = prop.isNullable;
      const childSuggestedName = `${parentName}${toPascalCase(key)}`;

      let typeStr = renderType(prop.node, childSuggestedName, indent);

      if (isNullable) {
        typeStr = `${typeStr} | null`;
      }

      const optMarker = isOptional ? "?" : "";

      lines.push(`${indent}${readonlyPrefix}${propKey}${optMarker}: ${typeStr};`);
    }

    return lines.join("\n");
  }

  // Handle Root Node
  if (rootNode.kind === "object") {
    renderType(rootNode, rootTypeName, "  ");
  } else if (rootNode.kind === "array") {
    const itemTypeName = `${rootTypeName}Item`;
    const elemType = renderType(rootNode.element, itemTypeName, "  ");

    if (options.declarationType === "interface") {
      declarations.push({
        name: rootTypeName,
        code: `${exportPrefix}interface ${rootTypeName} extends Array<${elemType}> {}`,
      });
    } else {
      declarations.push({
        name: rootTypeName,
        code: `${exportPrefix}type ${rootTypeName} = ${elemType}[];`,
      });
    }
  } else {
    // Primitive or Union root
    const rootTypeStr = renderType(rootNode, rootTypeName, "  ");
    declarations.push({
      name: rootTypeName,
      code: `${exportPrefix}type ${rootTypeName} = ${rootTypeStr};`,
    });
  }

  // Sort declarations: root type first or natural topological order
  const rootDecl = declarations.find((d) => d.name === rootTypeName);
  const otherDecls = declarations.filter((d) => d.name !== rootTypeName);
  const orderedDecls = rootDecl ? [rootDecl, ...otherDecls] : declarations;

  const code = orderedDecls.map((d) => d.code).join("\n\n");
  const report = generateInferenceReport(rootNode, sampleCount);

  return {
    code,
    inferredType: rootTypeName,
    report,
  };
}
