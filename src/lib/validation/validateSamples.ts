import { z } from "zod";
import type { SchemaNode } from "../../types/schema";
import type {
  ValidationSummary,
  SampleValidationResult,
  ValidationErrorItem,
  ZodOptions,
} from "../../types/generator";

/**
 * Builds a live Zod schema in memory from a SchemaNode AST.
 * This guarantees 100% safe execution without eval or new Function.
 */
export function buildRuntimeZodSchema(
  node: SchemaNode,
  options: Partial<ZodOptions> = {}
): z.ZodTypeAny {
  const detectFormats = options.detectFormats !== false;
  const strictness = options.strictness || "strip";

  if (node.kind === "primitive") {
    let schema: z.ZodTypeAny;
    switch (node.type) {
      case "string":
        schema = z.string();
        if (detectFormats && node.format) {
          if (node.format === "email") schema = (schema as z.ZodString).email();
          if (node.format === "url") schema = (schema as z.ZodString).url();
          if (node.format === "uuid") schema = (schema as z.ZodString).uuid();
          if (node.format === "iso-date")
            schema = (schema as z.ZodString).datetime({ offset: true });
        }
        return schema;
      case "number":
        return z.number();
      case "boolean":
        return z.boolean();
      case "null":
        return z.null();
      case "undefined":
        return z.undefined();
      case "unknown":
      default:
        return z.unknown();
    }
  }

  if (node.kind === "literal") {
    return z.literal(node.value as never);
  }

  if (node.kind === "array") {
    return z.array(buildRuntimeZodSchema(node.element, options));
  }

  if (node.kind === "union") {
    const schemas = node.types.map((t) => buildRuntimeZodSchema(t, options));
    if (schemas.length >= 2) {
      return z.union([schemas[0], schemas[1], ...schemas.slice(2)] as [
        z.ZodTypeAny,
        z.ZodTypeAny,
        ...z.ZodTypeAny[]
      ]);
    }
    return schemas[0] || z.unknown();
  }

  if (node.kind === "object") {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const [key, prop] of Object.entries(node.properties)) {
      let fieldSchema = buildRuntimeZodSchema(prop.node, options);
      if (prop.isNullable) {
        fieldSchema = fieldSchema.nullable();
      }
      if (prop.isOptional) {
        fieldSchema = fieldSchema.optional();
      }
      shape[key] = fieldSchema;
    }

    let objSchema = z.object(shape);
    if (strictness === "strict") {
      objSchema = objSchema.strict() as typeof objSchema;
    } else if (strictness === "passthrough") {
      objSchema = objSchema.passthrough() as typeof objSchema;
    }
    return objSchema;
  }

  return z.unknown();
}

/**
 * Validates a list of JSON samples against the inferred schema.
 */
export function validateSamples(
  samples: Array<{ name: string; data: unknown }>,
  rootNode: SchemaNode,
  options: Partial<ZodOptions> = {}
): ValidationSummary {
  const schema = buildRuntimeZodSchema(rootNode, options);
  const results: SampleValidationResult[] = [];
  let validCount = 0;
  let failedCount = 0;

  samples.forEach((sample, index) => {
    const parseResult = schema.safeParse(sample.data);

    if (parseResult.success) {
      validCount++;
      results.push({
        sampleIndex: index + 1,
        sampleName: sample.name || `Sample ${index + 1}`,
        valid: true,
        errors: [],
      });
    } else {
      failedCount++;
      const errors: ValidationErrorItem[] = parseResult.error.issues.map(
        (issue) => ({
          path: issue.path.join(".") || "(root)",
          message: issue.message,
        })
      );

      results.push({
        sampleIndex: index + 1,
        sampleName: sample.name || `Sample ${index + 1}`,
        valid: false,
        errors,
      });
    }
  });

  return {
    totalSamples: samples.length,
    validSamples: validCount,
    failedSamples: failedCount,
    results,
  };
}
