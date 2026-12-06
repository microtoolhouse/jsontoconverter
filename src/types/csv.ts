export type CsvDelimiter = "," | ";" | "\t" | string;
export type CsvLineEnding = "crlf" | "lf";
export type NestedArrayHandling = "json" | "join";

export interface CsvOptions {
  delimiter: CsvDelimiter;
  includeHeaders: boolean;
  flattenNested: boolean;
  nestedArrayHandling: NestedArrayHandling;
  nullAsEmpty: boolean;
  includeBom: boolean;
  lineEnding: CsvLineEnding;
  formulaProtection: boolean;
  previewRowLimit: number;
  customFileName: string;
}

export interface CsvStatistics {
  totalRecords: number;
  totalColumns: number;
  previewedRows: number;
  flattenedFieldsCount: number;
  fileSizeBytes: number;
  status: "success" | "warning" | "error";
  warningMessage?: string;
}

export interface CsvResult {
  csv: string;
  headers: string[];
  previewRows: string[][];
  stats: CsvStatistics;
}
