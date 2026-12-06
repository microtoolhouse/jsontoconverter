import type {
  SchemaNode,
  InferenceReport,
  FieldObservation,
  ObjectNode,
} from "../../types/schema";
import {
  inferValueNode,
  mergeObjectNodes,
  mergeNodesList,
} from "./inferSchema";

export interface InferSamplesResult {
  rootNode: SchemaNode;
  report: InferenceReport;
}

/**
 * Summarizes the type representation for human-readable reports.
 */
function summarizeNodeType(node: SchemaNode): string {
  if (node.kind === "primitive") return node.type;
  if (node.kind === "literal") return String(node.value);
  if (node.kind === "array") return `${summarizeNodeType(node.element)}[]`;
  if (node.kind === "object") return "object";
  if (node.kind === "union") {
    return node.types.map(summarizeNodeType).join(" | ");
  }
  return "unknown";
}

/**
 * Traverses an inferred schema to compile comprehensive report metrics.
 */
export function generateInferenceReport(
  rootNode: SchemaNode,
  sampleCount: number
): InferenceReport {
  let totalFields = 0;
  let requiredFields = 0;
  let optionalFields = 0;
  let nullableFields = 0;
  let unionTypes = 0;
  let nestedObjects = 0;
  const observations: FieldObservation[] = [];

  function traverse(node: SchemaNode, currentPath: string) {
    if (node.kind === "union") {
      unionTypes++;
      for (const member of node.types) {
        traverse(member, currentPath);
      }
      return;
    }

    if (node.kind === "array") {
      traverse(node.element, `${currentPath}[]`);
      return;
    }

    if (node.kind === "object") {
      if (currentPath !== "") {
        nestedObjects++;
      }

      for (const [key, prop] of Object.entries(node.properties)) {
        totalFields++;
        if (prop.isOptional) optionalFields++;
        else requiredFields++;

        if (prop.isNullable) nullableFields++;

        const propPath = currentPath ? `${currentPath}.${key}` : key;
        const typeStr = summarizeNodeType(prop.node);

        observations.push({
          path: propPath,
          typeSummary: typeStr,
          count: prop.sampleCount,
          total: prop.totalSamples,
          optional: prop.isOptional,
          nullable: prop.isNullable,
        });

        traverse(prop.node, propPath);
      }
    }
  }

  traverse(rootNode, "");

  return {
    sampleCount,
    totalFields,
    requiredFields,
    optionalFields,
    nullableFields,
    unionTypes,
    nestedObjects,
    fieldObservations: observations,
  };
}

/**
 * Infers a single unified schema and report from one or multiple parsed JSON samples.
 */
export function inferFromSamples(
  samples: unknown[],
  detectFormats: boolean = true
): InferSamplesResult {
  if (!samples || samples.length === 0) {
    const emptyNode: SchemaNode = { kind: "primitive", type: "unknown" };
    return {
      rootNode: emptyNode,
      report: {
        sampleCount: 0,
        totalFields: 0,
        requiredFields: 0,
        optionalFields: 0,
        nullableFields: 0,
        unionTypes: 0,
        nestedObjects: 0,
        fieldObservations: [],
      },
    };
  }

  // If all samples are objects, merge them as an object suite
  const allObjects = samples.every(
    (s) => typeof s === "object" && s !== null && !Array.isArray(s)
  );

  let rootNode: SchemaNode;

  if (allObjects) {
    const objectNodes = samples.map(
      (s) => inferValueNode(s, detectFormats) as ObjectNode
    );
    rootNode = mergeObjectNodes(objectNodes, samples.length);
  } else {
    // If samples vary (e.g. some arrays, some primitives), infer each and merge
    const individualNodes = samples.map((s) =>
      inferValueNode(s, detectFormats)
    );
    rootNode = mergeNodesList(individualNodes);
  }

  const report = generateInferenceReport(rootNode, samples.length);

  return {
    rootNode,
    report,
  };
}
