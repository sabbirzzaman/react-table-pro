/**
 * Turns any JSON value into display text for a table cell.
 *
 * Note: the code exporter writes a copy of this function — keep them in sync.
 */
export function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value);
}

/** Short, single-line preview of a value (for dropdowns). */
export function previewValue(value: unknown, maxLength = 28): string {
  const text = formatCellValue(value);
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

/** `joinedAt` → "Joined At", `address.city` → "Address City", `id` → "ID". */
export function humanize(path: string): string {
  return path
    .split(/[._\-\s]+|(?<=[a-z0-9])(?=[A-Z])/)
    .filter(Boolean)
    .map((word) => (word.toLowerCase() === "id" ? "ID" : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
}
