export type PrimitiveType =
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "undefined"
  | "unknown";

export type StringFormat = "email" | "url" | "uuid" | "iso-date" | "none";

export interface PrimitiveNode {
  kind: "primitive";
  type: PrimitiveType;
  format?: StringFormat;
}

export interface LiteralNode {
  kind: "literal";
  value: string | number | boolean;
}

export interface ArrayNode {
  kind: "array";
  element: SchemaNode;
}

export interface ObjectNode {
  kind: "object";
  name?: string;
  properties: Record<string, InferredProperty>;
}

export interface UnionNode {
  kind: "union";
  types: SchemaNode[];
}

export type SchemaNode =
  | PrimitiveNode
  | LiteralNode
  | ArrayNode
  | ObjectNode
  | UnionNode;

export interface InferredProperty {
  node: SchemaNode;
  isOptional: boolean;
  isNullable: boolean;
  sampleCount: number;
  totalSamples: number;
}

export interface FieldObservation {
  path: string;
  typeSummary: string;
  count: number;
  total: number;
  optional: boolean;
  nullable: boolean;
}

export interface InferenceReport {
  sampleCount: number;
  totalFields: number;
  requiredFields: number;
  optionalFields: number;
  nullableFields: number;
  unionTypes: number;
  nestedObjects: number;
  fieldObservations: FieldObservation[];
}
