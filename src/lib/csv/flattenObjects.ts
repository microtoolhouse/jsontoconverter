export interface FlattenOptions {
  flattenNested: boolean;
  maxDepth?: number;
}

/**
 * Flattens a nested object into key-value pairs with dot notation.
 * Arrays are preserved as compact JSON strings or values.
 */
export function flattenObject(
  obj: Record<string, unknown>,
  options: FlattenOptions = { flattenNested: true },
  prefix = "",
  depth = 0
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const maxDepth = options.maxDepth ?? 20;

  for (const [key, val] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (
      options.flattenNested &&
      val !== null &&
      typeof val === "object" &&
      !Array.isArray(val) &&
      depth < maxDepth
    ) {
      const nested = flattenObject(
        val as Record<string, unknown>,
        options,
        newKey,
        depth + 1
      );
      Object.assign(result, nested);
    } else {
      result[newKey] = val;
    }
  }

  return result;
}

/**
 * Normalizes any JSON input (object, array of objects, array of primitives, primitive)
 * into a uniform array of flattened records.
 */
export function normalizeJsonToRows(
  input: unknown,
  options: FlattenOptions = { flattenNested: true }
): Array<Record<string, unknown>> {
  if (input === null || input === undefined) {
    return [];
  }

  // 1. Single object
  if (typeof input === "object" && !Array.isArray(input)) {
    return [flattenObject(input as Record<string, unknown>, options)];
  }

  // 2. Array
  if (Array.isArray(input)) {
    if (input.length === 0) {
      return [];
    }

    return input.map((item, index) => {
      if (item === null || item === undefined) {
        return { value: "" };
      }

      if (typeof item === "object") {
        if (Array.isArray(item)) {
          // Nested array element
          return { value: JSON.stringify(item) };
        }
        return flattenObject(item as Record<string, unknown>, options);
      }

      // Primitive array element (e.g. [1, 2, "test"])
      return { value: item };
    });
  }

  // 3. Single primitive
  return [{ value: input }];
}
