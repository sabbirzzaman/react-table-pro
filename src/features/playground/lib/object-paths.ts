import type { Row } from "../types";

export const isPlainObject = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isRowArray = (value: unknown): value is Row[] =>
  Array.isArray(value) && value.length > 0 && value.every(isPlainObject);

/** Reads a dot-separated path, e.g. `getByPath(row, "address.city")`. */
export function getByPath(source: unknown, path: string): unknown {
  if (!path) return source;
  return path.split(".").reduce<unknown>((value, key) => {
    return isPlainObject(value) ? value[key] : undefined;
  }, source);
}

/**
 * Every leaf path found in the rows, in first-seen order.
 * Nested objects are flattened (`address.city`); arrays count as leaves.
 */
export function getLeafPaths(rows: Row[], { maxDepth = 3, sampleSize = 50 } = {}): string[] {
  const paths = new Set<string>();

  const walk = (value: Row, prefix: string, depth: number) => {
    for (const [key, child] of Object.entries(value)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (isPlainObject(child) && depth < maxDepth) walk(child, path, depth + 1);
      else paths.add(path);
    }
  };

  rows.slice(0, sampleSize).forEach((row) => walk(row, "", 1));
  return [...paths];
}

/**
 * Finds where the rows live inside an API response.
 * Returns "" when the value itself is the array, or e.g. "data.items".
 */
export function findRowsPath(value: unknown, maxDepth = 3): string | null {
  if (isRowArray(value)) return "";
  if (!isPlainObject(value) || maxDepth === 0) return null;

  for (const [key, child] of Object.entries(value)) {
    const found = findRowsPath(child, maxDepth - 1);
    if (found !== null) return found ? `${key}.${found}` : key;
  }
  return null;
}

/** First non-empty value at `path` across the rows — used for type hints and previews. */
export function getSampleValue(rows: Row[], path: string): unknown {
  for (const row of rows) {
    const value = getByPath(row, path);
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}
