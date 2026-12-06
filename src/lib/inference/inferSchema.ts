import type {
  SchemaNode,
  StringFormat,
  PrimitiveType,
  InferredProperty,
  InferenceReport,
  FieldObservation,
  ObjectNode,
} from "../../types/schema";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
const ISO_DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;

export function detectStringFormat(value: string): StringFormat {
  if (UUID_REGEX.test(value)) return "uuid";
  if (EMAIL_REGEX.test(value)) return "email";
  if (URL_REGEX.test(value)) return "url";
  if (ISO_DATE_REGEX.test(value) && value.length >= 10) return "iso-date";
  return "none";
}

/**
 * Infer SchemaNode from a single JavaScript value.
 */
export function inferValueNode(
  value: unknown,
  detectFormats: boolean = true
): SchemaNode {
  if (value === null) {
    return { kind: "primitive", type: "null" };
  }

  if (value === undefined) {
    return { kind: "primitive", type: "undefined" };
  }

  const type = typeof value;

  if (type === "string") {
    const format = detectFormats
      ? detectStringFormat(value as string)
      : "none";
    return {
      kind: "primitive",
      type: "string",
      format: format !== "none" ? format : undefined,
    };
  }

  if (type === "number") {
    return { kind: "primitive", type: "number" };
  }

  if (type === "boolean") {
    return { kind: "primitive", type: "boolean" };
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return {
        kind: "array",
        element: { kind: "primitive", type: "unknown" },
      };
    }

    // Infer elements and merge into a common element schema
    const elementNodes = value.map((el) => inferValueNode(el, detectFormats));
    const mergedElement = mergeNodesList(elementNodes);
    return {
      kind: "array",
      element: mergedElement,
    };
  }

  if (type === "object") {
    const obj = value as Record<string, unknown>;
    const properties: Record<string, InferredProperty> = {};

    for (const [key, val] of Object.entries(obj)) {
      const isNullVal = val === null;
      properties[key] = {
        node: inferValueNode(val, detectFormats),
        isOptional: false,
        isNullable: isNullVal,
        sampleCount: 1,
        totalSamples: 1,
      };
    }

    return {
      kind: "object",
      properties,
    };
  }

  return { kind: "primitive", type: "unknown" };
}

/**
 * Merges two SchemaNodes into a compatible single SchemaNode or UnionNode.
 */
export function mergeTwoNodes(a: SchemaNode, b: SchemaNode): SchemaNode {
  // If identical primitives
  if (a.kind === "primitive" && b.kind === "primitive") {
    if (a.type === b.type) {
      return a.format === b.format ? a : { kind: "primitive", type: a.type };
    }
    // Both unknown/any
    if (a.type === "unknown") return b;
    if (b.type === "unknown") return a;
    return createUnion([a, b]);
  }

  // If one is null or undefined
  if (a.kind === "primitive" && (a.type === "null" || a.type === "undefined")) {
    return createUnion([a, b]);
  }
  if (b.kind === "primitive" && (b.type === "null" || b.type === "undefined")) {
    return createUnion([a, b]);
  }

  // If both are arrays
  if (a.kind === "array" && b.kind === "array") {
    // If one array has unknown element (empty array), use the other
    if (
      a.element.kind === "primitive" &&
      a.element.type === "unknown"
    ) {
      return b;
    }
    if (
      b.element.kind === "primitive" &&
      b.element.type === "unknown"
    ) {
      return a;
    }
    return {
      kind: "array",
      element: mergeTwoNodes(a.element, b.element),
    };
  }

  // If both are objects
  if (a.kind === "object" && b.kind === "object") {
    return mergeObjectNodes([a, b], 2);
  }

  // If one or both are unions
  if (a.kind === "union" || b.kind === "union") {
    const aTypes = a.kind === "union" ? a.types : [a];
    const bTypes = b.kind === "union" ? b.types : [b];
    return createUnion([...aTypes, ...bTypes]);
  }

  // Otherwise, fallback to union
  return createUnion([a, b]);
}

export function mergeNodesList(nodes: SchemaNode[]): SchemaNode {
  if (nodes.length === 0) {
    return { kind: "primitive", type: "unknown" };
  }
  return nodes.reduce((acc, curr) => mergeTwoNodes(acc, curr));
}

/**
 * Flattens and dedupes union members.
 */
export function createUnion(nodes: SchemaNode[]): SchemaNode {
  const flattened: SchemaNode[] = [];

  for (const node of nodes) {
    if (node.kind === "union") {
      flattened.push(...node.types);
    } else {
      flattened.push(node);
    }
  }

  // Deduplicate primitives and simple types
  const uniqueNodes: SchemaNode[] = [];
  const seenKeys = new Set<string>();

  for (const node of flattened) {
    let key = "";
    if (node.kind === "primitive") key = `primitive:${node.type}`;
    else if (node.kind === "literal") key = `literal:${node.value}`;
    else if (node.kind === "array") key = `array:${JSON.stringify(node.element)}`;
    else key = JSON.stringify(node);

    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueNodes.push(node);
    }
  }

  if (uniqueNodes.length === 1) {
    return uniqueNodes[0];
  }

  return {
    kind: "union",
    types: uniqueNodes,
  };
}

/**
 * Merges multiple ObjectNodes across samples, tracking field observation frequencies.
 */
export function mergeObjectNodes(
  objects: ObjectNode[],
  totalSamples: number
): ObjectNode {
  const allPropertyKeys = new Set<string>();

  for (const obj of objects) {
    for (const key of Object.keys(obj.properties)) {
      allPropertyKeys.add(key);
    }
  }

  const mergedProperties: Record<string, InferredProperty> = {};

  for (const key of allPropertyKeys) {
    const presentInObjects = objects.filter((o) => key in o.properties);
    const sampleCount = presentInObjects.length;
    const isOptional = sampleCount < totalSamples;

    // Collect all nodes and check for null presence
    let hasNull = false;
    const nodes: SchemaNode[] = [];

    for (const obj of presentInObjects) {
      const prop = obj.properties[key];
      if (prop.isNullable) hasNull = true;

      if (
        prop.node.kind === "primitive" &&
        prop.node.type === "null"
      ) {
        hasNull = true;
      } else {
        nodes.push(prop.node);
      }
    }

    let mergedNode: SchemaNode;
    if (nodes.length === 0) {
      // It was always null
      mergedNode = { kind: "primitive", type: "null" };
    } else {
      mergedNode = mergeNodesList(nodes);
    }

    mergedProperties[key] = {
      node: mergedNode,
      isOptional,
      isNullable: hasNull,
      sampleCount,
      totalSamples,
    };
  }

  return {
    kind: "object",
    properties: mergedProperties,
  };
}
