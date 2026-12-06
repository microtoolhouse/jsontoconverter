const JS_RESERVED_WORDS = new Set([
  "break", "case", "catch", "class", "const", "continue", "debugger",
  "default", "delete", "do", "else", "export", "extends", "finally",
  "for", "function", "if", "import", "in", "instanceof", "new",
  "return", "super", "switch", "this", "throw", "try", "typeof",
  "var", "void", "while", "with", "yield", "enum", "implements",
  "interface", "let", "package", "private", "protected", "public",
  "static", "await", "abstract", "boolean", "byte", "char", "double",
  "final", "float", "goto", "int", "long", "native", "short",
  "synchronized", "throws", "transient", "volatile"
]);

const VALID_IDENTIFIER_REGEX = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

/**
 * Returns a valid TypeScript identifier or quoted property key.
 */
export function formatPropertyKey(key: string): string {
  if (VALID_IDENTIFIER_REGEX.test(key) && !JS_RESERVED_WORDS.has(key)) {
    return key;
  }
  return JSON.stringify(key);
}

/**
 * Converts a raw property name or path into clean PascalCase for type names.
 */
export function toPascalCase(str: string): string {
  if (!str) return "Type";

  const cleaned = str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9_]/g, " ")
    .replace(/_{2,}/g, "_")
    .trim();

  if (!cleaned) return "Type";

  const words = cleaned.split(/[\s_-]+/);
  const pascal = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");

  // Ensure does not start with digit
  if (/^[0-9]/.test(pascal)) {
    return `T${pascal}`;
  }

  return pascal || "Type";
}

/**
 * Generates unique type name in a registry.
 */
export class TypeNameRegistry {
  private usedNames = new Set<string>();

  register(baseName: string): string {
    let name = toPascalCase(baseName);
    if (!this.usedNames.has(name)) {
      this.usedNames.add(name);
      return name;
    }

    let counter = 2;
    while (this.usedNames.has(`${name}${counter}`)) {
      counter++;
    }
    const finalName = `${name}${counter}`;
    this.usedNames.add(finalName);
    return finalName;
  }

  has(name: string): boolean {
    return this.usedNames.has(name);
  }
}
