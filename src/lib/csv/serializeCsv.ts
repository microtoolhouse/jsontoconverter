import type { CsvOptions } from "../../types/csv";
import { escapeCsvCell } from "./escapeCsvValue";

export interface SerializedOutput {
  csv: string;
  headers: string[];
  allRows: string[][];
  previewRows: string[][];
}

/**
 * Extracts the union of all column keys across records in order of first appearance.
 */
export function extractOrderedHeaders(
  records: Array<Record<string, unknown>>
): string[] {
  const headersSet = new Set<string>();

  for (const record of records) {
    for (const key of Object.keys(record)) {
      headersSet.add(key);
    }
  }

  return Array.from(headersSet);
}

/**
 * Serializes an array of flattened records into an RFC 4180 CSV string.
 */
export function serializeRecords(
  records: Array<Record<string, unknown>>,
  options: CsvOptions
): SerializedOutput {
  const headers = extractOrderedHeaders(records);
  const lineSeparator = options.lineEnding === "crlf" ? "\r\n" : "\n";
  const delimiter = options.delimiter || ",";

  const allRows: string[][] = [];
  const lines: string[] = [];

  // UTF-8 BOM for Microsoft Excel compatibility
  const bomPrefix = options.includeBom ? "\uFEFF" : "";

  // Headers
  if (options.includeHeaders && headers.length > 0) {
    const headerRow = headers.map((h) =>
      escapeCsvCell(h, {
        delimiter,
        nullAsEmpty: true,
        formulaProtection: false, // Don't formula protect header names
      })
    );
    lines.push(headerRow.join(delimiter));
  }

  // Rows
  for (const record of records) {
    const rowValues: string[] = [];
    const rawRow: string[] = [];

    for (const header of headers) {
      const val = record[header];
      const rawCellStr = val === undefined || val === null ? "" : String(val);
      rawRow.push(rawCellStr);

      const cellStr = escapeCsvCell(val, {
        delimiter,
        nullAsEmpty: options.nullAsEmpty,
        formulaProtection: options.formulaProtection,
      });
      rowValues.push(cellStr);
    }

    allRows.push(rawRow);
    lines.push(rowValues.join(delimiter));
  }

  const csv = `${bomPrefix}${lines.join(lineSeparator)}`;
  const previewRows = allRows.slice(0, options.previewRowLimit || 50);

  return {
    csv,
    headers,
    allRows,
    previewRows,
  };
}
