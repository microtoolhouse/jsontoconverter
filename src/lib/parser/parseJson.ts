export interface JsonParseSuccess<T = unknown> {
  success: true;
  data: T;
  raw: string;
  sizeBytes: number;
}

export interface JsonParseError {
  success: false;
  message: string;
  line?: number;
  column?: number;
  snippet?: string;
  sizeBytes: number;
}

export type JsonParseResult<T = unknown> = JsonParseSuccess<T> | JsonParseError;

export interface ParseJsonOptions {
  maxSizeBytes?: number;
  allowEmpty?: boolean;
}

/**
 * Calculates line and column number from a character index offset in text.
 */
export function getLineAndColumn(
  text: string,
  charIndex: number
): { line: number; column: number; snippet: string } {
  const boundedIndex = Math.max(0, Math.min(charIndex, text.length));
  const lines = text.slice(0, boundedIndex).split("\n");
  const line = lines.length;
  const column = lines[lines.length - 1].length + 1;

  // Extract surrounding context snippet
  const allLines = text.split("\n");
  const startLine = Math.max(0, line - 2);
  const endLine = Math.min(allLines.length, line + 1);
  const snippetLines: string[] = [];

  for (let i = startLine; i < endLine; i++) {
    const prefix = i + 1 === line ? "> " : "  ";
    snippetLines.push(`${prefix}${i + 1} | ${allLines[i]}`);
  }

  return { line, column, snippet: snippetLines.join("\n") };
}

/**
 * Attempts to extract error position from native JSON.parse SyntaxError.
 */
function extractPositionFromError(err: SyntaxError, text: string): number | null {
  const message = err.message;

  // Format: "at position 42" or "at line 2 column 5"
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    return parseInt(posMatch[1], 10);
  }

  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    const targetLine = parseInt(lineColMatch[1], 10);
    const targetCol = parseInt(lineColMatch[2], 10);
    const lines = text.split("\n");
    let currentPos = 0;
    for (let i = 0; i < targetLine - 1 && i < lines.length; i++) {
      currentPos += lines[i].length + 1; // +1 for \n
    }
    return currentPos + targetCol - 1;
  }

  // Fallback: Check if message contains a snippet like ..."..." is not valid JSON
  const snippetMatch = message.match(/\.\.\."(.*?)"/);
  if (snippetMatch && snippetMatch[1]) {
    const rawSnippet = snippetMatch[1].replace(/\\"/g, '"');
    const idx = text.indexOf(rawSnippet);
    if (idx !== -1) {
      return idx;
    }
  }

  // Fallback scanner: scan prefix to locate the character that causes the syntax fault
  for (let i = 1; i <= text.length; i++) {
    try {
      JSON.parse(text.slice(0, i));
    } catch (e) {
      const msg = (e as SyntaxError).message;
      if (!msg.includes("end of JSON") && !msg.includes("Unexpected end of data") && !msg.includes("unexpected end")) {
        return Math.max(0, i - 1);
      }
    }
  }

  return 0;
}

/**
 * Parses JSON safely without eval, validating size limits and returning structured error location.
 */
export function parseJson<T = unknown>(
  input: string,
  options: ParseJsonOptions = {}
): JsonParseResult<T> {
  const trimmed = input.trim();
  const sizeBytes = new Blob([input]).size;

  if (options.maxSizeBytes && sizeBytes > options.maxSizeBytes) {
    const maxMb = (options.maxSizeBytes / (1024 * 1024)).toFixed(1);
    const currMb = (sizeBytes / (1024 * 1024)).toFixed(2);
    return {
      success: false,
      message: `Payload size (${currMb} MB) exceeds maximum allowed limit of ${maxMb} MB.`,
      sizeBytes,
    };
  }

  if (!trimmed) {
    if (options.allowEmpty) {
      return {
        success: true,
        data: null as unknown as T,
        raw: input,
        sizeBytes,
      };
    }
    return {
      success: false,
      message: "JSON input is empty. Paste or upload JSON data to begin.",
      sizeBytes,
    };
  }

  try {
    const data = JSON.parse(input) as T;
    return {
      success: true,
      data,
      raw: input,
      sizeBytes,
    };
  } catch (err) {
    if (err instanceof SyntaxError) {
      const pos = extractPositionFromError(err, input);
      if (pos !== null) {
        const { line, column, snippet } = getLineAndColumn(input, pos);
        return {
          success: false,
          message: `${err.message} (Line ${line}, Column ${column})`,
          line,
          column,
          snippet,
          sizeBytes,
        };
      }
      return {
        success: false,
        message: err.message,
        sizeBytes,
      };
    }

    return {
      success: false,
      message: "An unknown error occurred while parsing JSON.",
      sizeBytes,
    };
  }
}
