import { isPlainObject } from "@/features/playground/lib/object-paths";
import type { Row } from "@/features/playground/types";

const MAX_DEPTH = 4;
/** From this many keys, a nested object may be a list by id or date instead of fixed fields. */
const MANY_KEYS = 50;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * Builds a TypeScript type literal from all the rows.
 * Keys missing from some rows become optional; mixed values become unions.
 */
export function inferRowType(rows: Row[]): string {
  return objectType(rows, 0);
}

function inferType(values: unknown[], depth: number): string {
  // There is no telling what comes instead of `null`, and `null` alone would refuse all of it.
  if (values.every((value) => value === null)) return "unknown";

  const types = new Set<string>();
  const objects: Row[] = [];
  const arrayItems: unknown[] = [];
  let hasArray = false;

  for (const value of values) {
    if (value === null) types.add("null");
    else if (Array.isArray(value)) {
      hasArray = true;
      // Not `push(...value)`, which fails on very long lists.
      for (const item of value) arrayItems.push(item);
    } else if (isPlainObject(value)) objects.push(value);
    else if (["string", "number", "boolean"].includes(typeof value)) types.add(typeof value);
    else types.add("unknown");
  }

  if (objects.length) {
    types.add(depth >= MAX_DEPTH ? "Record<string, unknown>" : objectType(objects, depth + 1));
  }
  if (hasArray) {
    const item = inferType(arrayItems, depth + 1);
    types.add(item.includes("|") ? `(${item})[]` : `${item}[]`);
  }

  return [...types].join(" | ");
}

function objectType(objects: Row[], depth: number): string {
  // Every value by key, in one pass: there can be thousands of rows.
  const fields = new Map<string, unknown[]>();
  let valueCount = 0;
  for (const object of objects) {
    for (const [key, value] of Object.entries(object)) {
      const values = fields.get(key);
      if (values) values.push(value);
      else fields.set(key, [value]);
      valueCount++;
    }
  }

  // `{}` would allow any value, not just objects.
  if (!fields.size) return "Record<string, unknown>";

  // Many keys, but each object only has a few of them: the keys are data, such as ids.
  const isLookup = fields.size >= MANY_KEYS && valueCount / objects.length < fields.size / 2;
  if (depth > 0 && isLookup) {
    return `Record<string, ${inferType([...fields.values()].flat(), depth)}>`;
  }

  const lines = [...fields].map(([key, values]) => {
    const isAlwaysNull = values.every((value) => value === null);
    const comment = isAlwaysNull
      ? "\n/** Always null in the data so far. Fill in the real type. */\n"
      : "";
    const name = IDENTIFIER.test(key) ? key : JSON.stringify(key);
    const optional = values.length < objects.length ? "?" : "";
    return `${comment}${name}${optional}: ${inferType(values, depth)};`;
  });

  return `{ ${lines.join(" ")} }`;
}
