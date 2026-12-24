import { isPlainObject } from "@/features/playground/lib/object-paths";
import type { Row } from "@/features/playground/types";

const MAX_DEPTH = 4;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * Builds a TypeScript type literal from sample rows.
 * Keys missing from some rows become optional; mixed values become unions.
 */
export function inferRowType(rows: Row[]): string {
  return objectType(rows.slice(0, 100), 0);
}

function inferType(values: unknown[], depth: number): string {
  const types = new Set<string>();
  const objects: Row[] = [];
  const arrayItems: unknown[] = [];
  let hasArray = false;

  for (const value of values) {
    if (value === null) types.add("null");
    else if (Array.isArray(value)) {
      hasArray = true;
      arrayItems.push(...value);
    } else if (isPlainObject(value)) objects.push(value);
    else if (["string", "number", "boolean"].includes(typeof value)) types.add(typeof value);
    else types.add("unknown");
  }

  if (objects.length) {
    types.add(depth >= MAX_DEPTH ? "Record<string, unknown>" : objectType(objects, depth + 1));
  }
  if (hasArray) {
    const item = arrayItems.length ? inferType(arrayItems, depth + 1) : "unknown";
    types.add(item.includes("|") ? `(${item})[]` : `${item}[]`);
  }

  return [...types].join(" | ") || "unknown";
}

function objectType(objects: Row[], depth: number): string {
  const keys = [...new Set(objects.flatMap((object) => Object.keys(object)))];
  // `{}` would allow any value, not just objects.
  if (!keys.length) return "Record<string, unknown>";

  const fields = keys.map((key) => {
    const present = objects.filter((object) => key in object);
    const optional = present.length < objects.length ? "?" : "";
    const name = IDENTIFIER.test(key) ? key : JSON.stringify(key);
    return `${name}${optional}: ${inferType(
      present.map((object) => object[key]),
      depth,
    )};`;
  });

  return `{ ${fields.join(" ")} }`;
}
