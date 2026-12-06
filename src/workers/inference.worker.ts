import { parseJson } from "../lib/parser/parseJson";
import { inferFromSamples } from "../lib/inference/mergeSamples";
import { generateTypeScript } from "../lib/generators/typescript/generateTypes";
import { generateZod } from "../lib/generators/zod/generateZod";
import { validateSamples } from "../lib/validation/validateSamples";
import type { TypeScriptOptions, ZodOptions } from "../types/generator";

export interface InferenceWorkerRequest {
  id: string;
  type: "typescript" | "zod";
  samples: Array<{ name: string; raw: string }>;
  tsOptions?: Partial<TypeScriptOptions>;
  zodOptions?: Partial<ZodOptions>;
}

export interface InferenceWorkerResponse {
  id: string;
  success: boolean;
  code?: string;
  inferredType?: string;
  report?: unknown;
  validationSummary?: unknown;
  error?: string;
  errorLocation?: { line?: number; column?: number; snippet?: string };
}

self.onmessage = (e: MessageEvent<InferenceWorkerRequest>) => {
  const req = e.data;

  try {
    const parsedSamples: Array<{ name: string; data: unknown }> = [];

    for (let i = 0; i < req.samples.length; i++) {
      const sample = req.samples[i];
      const res = parseJson(sample.raw);
      if (!res.success) {
        self.postMessage({
          id: req.id,
          success: false,
          error: `Sample ${i + 1} (${sample.name || "Untitled"}): ${res.message}`,
          errorLocation: {
            line: res.line,
            column: res.column,
            snippet: res.snippet,
          },
        } as InferenceWorkerResponse);
        return;
      }
      parsedSamples.push({ name: sample.name, data: res.data });
    }

    const { rootNode, report } = inferFromSamples(
      parsedSamples.map((s) => s.data)
    );

    if (req.type === "typescript") {
      const gen = generateTypeScript(rootNode, req.tsOptions, parsedSamples.length);
      self.postMessage({
        id: req.id,
        success: true,
        code: gen.code,
        inferredType: gen.inferredType,
        report,
      } as InferenceWorkerResponse);
    } else {
      const gen = generateZod(rootNode, req.zodOptions, parsedSamples.length);
      const validationSummary = validateSamples(
        parsedSamples,
        rootNode,
        req.zodOptions
      );
      self.postMessage({
        id: req.id,
        success: true,
        code: gen.code,
        inferredType: gen.inferredType,
        report,
        validationSummary,
      } as InferenceWorkerResponse);
    }
  } catch (err) {
    self.postMessage({
      id: req.id,
      success: false,
      error: err instanceof Error ? err.message : "Inference processing error",
    } as InferenceWorkerResponse);
  }
};
