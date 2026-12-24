import type { Row } from "../types";

export const isPlainObject = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isRowArray = (value: unknown): value is Row[] =>
  Array.isArray(value) && value.length > 0 && value.every(isPlainObject);

/**
 * The keys a path goes through, or `null` if it leads nowhere. Keys can contain dots
 * themselves, so this looks at which ones exist: "user.name" is ["user", "name"] in
 * `{ user: { name } }`, but ["user.name"] in `{ "user.name": … }`.
 */
export function resolvePath(source: unknown, path: string): string[] | null {
  if (!isPlainObject(source)) return null;

  for (let dot = path.indexOf("."); dot !== -1; dot = path.indexOf(".", dot + 1)) {
    const key = path.slice(0, dot);
    const rest = Object.hasOwn(source, key) && resolvePath(source[key], path.slice(dot + 1));
    if (rest) return [key, ...rest];
  }
  return Object.hasOwn(source, path) ? [path] : null;
}

/** Reads a dot-separated path, e.g. `getByPath(row, "address.city")`. "" is the source itself. */
export function getByPath(source: unknown, path: string): unknown {
  if (!path) return source;
  const keys = resolvePath(source, path);
  return keys?.reduce<unknown>((value, key) => (value as Row)[key], source);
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
