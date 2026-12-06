# Quality Assurance & Testing Suite

**Application:** JSON to Converter (`jsontoconverter.com`)  
**Test Framework:** Vitest v5.1.1  
**Total Tests Executed:** 52  
**Passing Status:** 52 Passed / 0 Failed (100% Pass Rate)  

---

## 1. Test Suite Summary

| Test Suite File | Test Count | Scope | Key Validations |
| :--- | :---: | :--- | :--- |
| `tests/parser/parseJson.test.ts` | 7 | Safe JSON parsing | Valid objects, arrays, primitives, empty input guards, character offset line/column locator, payload size limits. |
| `tests/inference/inferSchema.test.ts` | 5 | Schema inference & merging | String format regex detection, multi-sample merging, optional vs nullable separation, union types, empty arrays. |
| `tests/typescript/generateTypes.test.ts` | 5 | TypeScript code generation | Export declarations, interface vs type aliases, simultaneous `phone?: string \| null;`, root arrays, readonly modifiers, identifier escaping. |
| `tests/zod/generateZod.test.ts` | 4 | Zod 4 schema generation & runtime testing | Zod 4 syntax, `z.infer` static types, `.nullable().optional()`, strictness modes, safe in-memory validation of samples without eval. |
| `tests/csv/jsonToCsv.test.ts` | 31 | Independent CSV transformation | 31 comprehensive cases: objects, arrays, deep nesting, formula injection defense, negative number preservation, PapaParse RFC 4180 verification. |

---

## 2. Comprehensive CSV Test Cases (31 Cases)

1. **Case 1: Standard Array of Objects** – Verifies multi-row conversion and column header extraction.
2. **Case 2: Single JSON Object** – Correctly outputs 1 header row and 1 data row.
3. **Case 3: Array of Primitives** – Formats `[1, 2, "three"]` into a clean `value` column.
4. **Case 4: Mixed Root Array** – Normalizes arrays containing both objects and primitive items.
5. **Case 5: Nested Object Flattening** – Flattens deep properties using standard dot-notation (`address.city`).
6. **Case 6: Nested Array Preservation** – Serializes child arrays as compact JSON strings inside cells without creating unexpected duplicate rows.
7. **Case 7: Heterogeneous Object Shapes** – Computes union of all columns in order of first appearance.
8. **Case 8: Missing Properties** – Emits empty cells for omitted keys without shifting column alignments.
9. **Case 9: Null Value Handling** – Configurable toggle between empty cell (default) and literal `"null"`.
10. **Case 10: Empty Objects** – Processes `{}` records without syntax errors.
11. **Case 11: Empty Array Input** – Gracefully returns warning state without breaking.
12. **Case 12: Commas in Data** – Properly wraps values containing commas in double quotes (`"Hello, World"`).
13. **Case 13: Quotes in Data** – Escapes internal double quotes by doubling them (`"He said ""Hello"""`).
14. **Case 14: Newlines in Data** – Preserves multiline strings inside quoted cells.
15. **Case 15: Multilingual Unicode & Emoji** – Verifies full fidelity for Japanese, Hindi, and Emoji characters.
16. **Case 16: Custom Delimiter (Pipe `|`)** – Correctly formats data using arbitrary custom delimiters.
17. **Case 17: Tab Delimiter (TSV)** – Generates valid Tab-Separated Values.
18. **Case 18: Semicolon Delimiter** – Supports European spreadsheet format where comma represents decimal point.
19. **Case 19: Headers Disabled** – Allows suppressing the initial header line.
20. **Case 20: Microsoft Excel UTF-8 BOM** – Prepends Byte Order Mark (`\uFEFF`) to prevent Excel character corruption.
21. **Case 21: Windows CRLF Line Endings** – Emits standard `\r\n` line endings.
22. **Case 22: Unix LF Line Endings** – Emits clean `\n` line endings.
23. **Case 23: Disabling Nested Flattening** – Preserves nested objects as compact JSON strings inside their cell.
24. **Case 24: Formula Injection Defense (`=`)** – Sanitizes malicious `=cmd|' /C calc'!A0` with a leading single quote.
25. **Case 25: Formula Injection Defense (`+`)** – Sanitizes strings starting with `+`.
26. **Case 26: Formula Injection Defense (`@`)** – Sanitizes strings starting with `@`.
27. **Case 27: Legitimate Negative Numbers Preserved** – Guarantees that valid numbers like `-42` or `-0.054` are NOT corrupted with quotes.
28. **Case 28: Legitimate Positive Numbers Preserved** – Preserves valid numbers with leading plus sign (`+12.5`).
29. **Case 29: Large Datasets (1,000 Records)** – Validates high-volume processing speed and pagination limit handling.
30. **Case 30: Deep Nesting** – Handles deeply nested structures (`a.b.c.d`) up to maximum depth recursion.
31. **Case 31: PapaParse Cross-Verification** – Serializes complex CSV data and parses it back using PapaParse to guarantee 100% RFC 4180 fidelity.

---

## 3. Running Automated Tests Locally

```bash
# Run all unit test suites once
npm test

# Run tests in watch mode during development
npm run test:watch

# Run TypeScript typecheck
npm run typecheck

# Run production static build verification
npm run build
```
