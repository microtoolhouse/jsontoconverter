import type { InferenceReport } from "./schema";

export type TsDeclarationType = "interface" | "type";
export type UnknownFallback = "unknown" | "any";

export interface TypeScriptOptions {
  declarationType: TsDeclarationType;
  rootName: string;
  exportDeclaration: boolean;
  readonlyProps: boolean;
  unknownFallback: UnknownFallback;
  detectFormats: boolean;
  inlineNested: boolean;
  includeComments: boolean;
}

export type ZodStrictness = "strip" | "strict" | "passthrough";

export interface ZodOptions {
  rootName: string;
  exportDeclaration: boolean;
  generateType: boolean;
  strictness: ZodStrictness;
  detectFormats: boolean;
  includeComments: boolean;
}

export interface GeneratedResult {
  code: string;
  inferredType?: string;
  report: InferenceReport;
}

export interface ValidationErrorItem {
  path: string;
  message: string;
}

export interface SampleValidationResult {
  sampleIndex: number;
  sampleName: string;
  valid: boolean;
  errors: ValidationErrorItem[];
}

export interface ValidationSummary {
  totalSamples: number;
  validSamples: number;
  failedSamples: number;
  results: SampleValidationResult[];
}
