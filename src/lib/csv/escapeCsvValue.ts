import type { CsvOptions } from "../../types/csv";

const DANGEROUS_FORMULA_CHARS = ["=", "+", "-", "@", "\t", "\r"];

/**
 * Checks whether a string or value is a legitimate finite number (including negative decimals and exponents).
 */
export function isLegitimateNumber(str: string): boolean {
  if (!str || typeof str !== "string") return false;
  const trimmed = str.trim();
  if (trimmed === "") return false;
  // Regex strictly checking valid numbers (e.g. -42, +15, 3.1415, -0.05, 1e-4)
  const numberRegex = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
  return numberRegex.test(trimmed) && !isNaN(Number(trimmed));
}

/**
 * Escapes formula characters to prevent CSV Injection in Excel/Google Sheets.
 * Does not corrupt legitimate negative or positive numbers.
 */
export function sanitizeFormulaInjection(value: string): string {
  if (!value || typeof value !== "string") return value;

  const firstChar = value.charAt(0);
  if (DANGEROUS_FORMULA_CHARS.includes(firstChar)) {
    // If it starts with - or + and is a genuine number, do not escape
    if ((firstChar === "-" || firstChar === "+") && isLegitimateNumber(value)) {
      return value;
    }
    // Prefix with single quote to force spreadsheet to treat as plain text
    return `'${value}`;
  }

  return value;
}

/**
 * Serializes a cell value according to RFC 4180 CSV specifications and security rules.
 */
export function escapeCsvCell(
  rawVal: unknown,
  options: Pick<CsvOptions, "delimiter" | "nullAsEmpty" | "formulaProtection">
): string {
  if (rawVal === undefined || rawVal === null) {
    if (rawVal === null && !options.nullAsEmpty) {
      return "null";
    }
    return "";
  }

  let str: string;
  if (typeof rawVal === "object") {
    str = JSON.stringify(rawVal);
  } else {
    str = String(rawVal);
  }

  // Formula protection
  if (options.formulaProtection) {
    str = sanitizeFormulaInjection(str);
  }

  // Check if quoting is needed according to RFC 4180
  const delimiter = options.delimiter || ",";
  const needsQuotes =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r");

  if (needsQuotes) {
    // Escape double quotes by doubling them ("" -> """")
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  }

  return str;
}
