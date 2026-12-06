import type { CsvOptions, CsvResult, CsvStatistics } from "../../types/csv";
import { normalizeJsonToRows } from "./flattenObjects";
import { serializeRecords } from "./serializeCsv";

export const defaultCsvOptions: CsvOptions = {
  delimiter: ",",
  includeHeaders: true,
  flattenNested: true,
  nestedArrayHandling: "json",
  nullAsEmpty: true,
  includeBom: false,
  lineEnding: "crlf",
  formulaProtection: true,
  previewRowLimit: 50,
  customFileName: "export.csv",
};

/**
 * Converts any JSON structure into full CSV output with statistics and table preview.
 */
export function convertJsonToCsv(
  jsonInput: unknown,
  userOptions: Partial<CsvOptions> = {}
): CsvResult {
  const options: CsvOptions = {
    ...defaultCsvOptions,
    ...userOptions,
  };

  if (jsonInput === null || jsonInput === undefined) {
    const emptyStats: CsvStatistics = {
      totalRecords: 0,
      totalColumns: 0,
      previewedRows: 0,
      flattenedFieldsCount: 0,
      fileSizeBytes: 0,
      status: "warning",
      warningMessage: "Empty or invalid JSON provided.",
    };
    return {
      csv: "",
      headers: [],
      previewRows: [],
      stats: emptyStats,
    };
  }

  // 1. Normalize and optionally flatten objects
  const records = normalizeJsonToRows(jsonInput, {
    flattenNested: options.flattenNested,
  });

  // 2. Count flattened fields (keys with dot notation)
  let flattenedCount = 0;
  for (const record of records) {
    for (const key of Object.keys(record)) {
      if (key.includes(".")) flattenedCount++;
    }
  }

  // 3. Serialize records to CSV
  const { csv, headers, previewRows } = serializeRecords(records, options);
  const fileSizeBytes = new Blob([csv]).size;

  let status: CsvStatistics["status"] = "success";
  let warningMessage: string | undefined = undefined;

  if (records.length === 0) {
    status = "warning";
    warningMessage = "JSON evaluated to an empty record set.";
  }

  const stats: CsvStatistics = {
    totalRecords: records.length,
    totalColumns: headers.length,
    previewedRows: previewRows.length,
    flattenedFieldsCount: flattenedCount,
    fileSizeBytes,
    status,
    warningMessage,
  };

  return {
    csv,
    headers,
    previewRows,
    stats,
  };
}
