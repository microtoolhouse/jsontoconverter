import { parseJson } from "../lib/parser/parseJson";
import { convertJsonToCsv } from "../lib/csv/jsonToCsv";
import type { CsvOptions } from "../types/csv";

export interface CsvWorkerRequest {
  id: string;
  rawJson: string;
  options: Partial<CsvOptions>;
}

export interface CsvWorkerResponse {
  id: string;
  success: boolean;
  csv?: string;
  headers?: string[];
  previewRows?: string[][];
  stats?: unknown;
  error?: string;
  errorLocation?: { line?: number; column?: number; snippet?: string };
}

self.onmessage = (e: MessageEvent<CsvWorkerRequest>) => {
  const req = e.data;

  try {
    const parseRes = parseJson(req.rawJson);
    if (!parseRes.success) {
      self.postMessage({
        id: req.id,
        success: false,
        error: parseRes.message,
        errorLocation: {
          line: parseRes.line,
          column: parseRes.column,
          snippet: parseRes.snippet,
        },
      } as CsvWorkerResponse);
      return;
    }

    const result = convertJsonToCsv(parseRes.data, req.options);

    self.postMessage({
      id: req.id,
      success: true,
      csv: result.csv,
      headers: result.headers,
      previewRows: result.previewRows,
      stats: result.stats,
    } as CsvWorkerResponse);
  } catch (err) {
    self.postMessage({
      id: req.id,
      success: false,
      error: err instanceof Error ? err.message : "CSV processing error",
    } as CsvWorkerResponse);
  }
};
