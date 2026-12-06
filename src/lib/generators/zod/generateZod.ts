import type {
  ZodOptions,
  GeneratedResult,
} from "../../../types/generator";
import type { SchemaNode, ObjectNode } from "../../../types/schema";
import { formatPropertyKey, toPascalCase, TypeNameRegistry } from "../typescript/naming";
import { generateInferenceReport } from "../../inference/mergeSamples";

export const defaultZodOptions: ZodOptions = {
  rootName: "User",
  exportDeclaration: true,
  generateType: true,
  strictness: "strip",
  detectFormats: true,
  includeComments: true,
};

interface ZodDeclaration {
  name: string;
  code: string;
  typeName: string;
}

export function generateZod(
  rootNode: SchemaNode,
  userOptions: Partial<ZodOptions> = {},
  sampleCount: number = 1
): GeneratedResult {
  const options: ZodOptions = {
    ...defaultZodOptions,
    ...userOptions,
  };

  const registry = new TypeNameRegistry();
  const declarations: ZodDeclaration[] = [];
  const exportPrefix = options.exportDeclaration ? "export " : "";

  const rootBase = options.rootName ? toPascalCase(options.rootName) : "User";
  const rootSchemaName = `${rootBase}Schema`;
  const rootTypeName = rootBase;

  function renderZodType(
    node: SchemaNode,
    suggestedName: string,
    indent: string = "  "
  ): string {
    if (node.kind === "primitive") {
      switch (node.type) {
        case "string": {
          if (options.detectFormats && node.format) {
            if (node.format === "email") return "z.string().email()";
            if (node.format === "url") return "z.string().url()";
            if (node.format === "uuid") return "z.string().uuid()";
            if (node.format === "iso-date") return "z.string().datetime()";
          }
          return "z.string()";
        }
        case "number":
          return "z.number()";
        case "boolean":
          return "z.boolean()";
        case "null":
          return "z.null()";
        case "undefined":
          return "z.undefined()";
        case "unknown":
        default:
          return "z.unknown()";
      }
    }

    if (node.kind === "literal") {
      return `z.literal(${JSON.stringify(node.value)})`;
    }

    if (node.kind === "array") {
      const itemName = suggestedName.endsWith("s")
        ? suggestedName.slice(0, -1)
        : `${suggestedName}Item`;
      const elemStr = renderZodType(node.element, itemName, indent);
      return `z.array(${elemStr})`;
    }

    if (node.kind === "union") {
      const types = node.types.map((t: SchemaNode) =>
        renderZodType(t, suggestedName, indent)
      );
      return `z.union([${types.join(", ")}])`;
    }

    if (node.kind === "object") {
      const baseName = toPascalCase(suggestedName);
      const schemaName =
        suggestedName === rootTypeName ? rootSchemaName : `${baseName}Schema`;
      const typeName = suggestedName === rootTypeName ? rootTypeName : baseName;

      // Check if already declared
      const existing = declarations.find((d) => d.name === schemaName);
      if (existing) return schemaName;

      // Render object properties
      const body = renderObjectFields(node, baseName, indent + "  ");
      let strictModifier = "";
      if (options.strictness === "strict") strictModifier = ".strict()";
      else if (options.strictness === "passthrough")
        strictModifier = ".passthrough()";

      const schemaCode = `${exportPrefix}const ${schemaName} = z.object({\n${body}\n})${strictModifier};`;

      declarations.push({
        name: schemaName,
        code: schemaCode,
        typeName,
      });

      return schemaName;
    }

    return "z.unknown()";
  }

  function renderObjectFields(
    node: ObjectNode,
    parentName: string,
    indent: string
  ): string {
    const keys = Object.keys(node.properties);
    if (keys.length === 0) {
      return "";
    }

    const lines: string[] = [];

    for (const [key, prop] of Object.entries(node.properties)) {
      const propKey = formatPropertyKey(key);
      const childName = `${parentName}${toPascalCase(key)}`;

      let zodField = renderZodType(prop.node, childName, indent);

      if (prop.isNullable) {
        zodField = `${zodField}.nullable()`;
      }
      if (prop.isOptional) {
        zodField = `${zodField}.optional()`;
      }

      let comment = "";
      if (options.includeComments && prop.totalSamples > 1) {
        const pct = Math.round((prop.sampleCount / prop.totalSamples) * 100);
        comment = ` // Observed in ${prop.sampleCount}/${prop.totalSamples} (${pct}%) samples`;
      }

      lines.push(`${indent}${propKey}: ${zodField},${comment}`);
    }

    return lines.join("\n");
  }

  // Handle Root Node
  if (rootNode.kind === "object") {
    renderZodType(rootNode, rootTypeName, "  ");
  } else if (rootNode.kind === "array") {
    const itemName = `${rootBase}Item`;
    const elemZod = renderZodType(rootNode.element, itemName, "  ");
    const schemaCode = `${exportPrefix}const ${rootSchemaName} = z.array(${elemZod});`;
    declarations.push({
      name: rootSchemaName,
      code: schemaCode,
      typeName: rootTypeName,
    });
  } else {
    // Primitive or Union root
    const rootZod = renderZodType(rootNode, rootTypeName, "  ");
    const schemaCode = `${exportPrefix}const ${rootSchemaName} = ${rootZod};`;
    declarations.push({
      name: rootSchemaName,
      code: schemaCode,
      typeName: rootTypeName,
    });
  }

  // Ordering: dependencies first, root schema last
  const rootDecl = declarations.find((d) => d.name === rootSchemaName);
  const otherDecls = declarations.filter((d) => d.name !== rootSchemaName);
  const orderedDecls = [...otherDecls, ...(rootDecl ? [rootDecl] : [])];

  const imports = 'import { z } from "zod";';
  const schemasBody = orderedDecls.map((d) => d.code).join("\n\n");

  let typeExports = "";
  if (options.generateType && rootDecl) {
    typeExports = `\n\n${exportPrefix}type ${rootDecl.typeName} = z.infer<typeof ${rootDecl.name}>;`;
  }

  const code = `${imports}\n\n${schemasBody}${typeExports}`;
  const report = generateInferenceReport(rootNode, sampleCount);

  return {
    code,
    inferredType: rootTypeName,
    report,
  };
}
