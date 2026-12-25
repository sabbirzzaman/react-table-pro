import {
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_WEIGHT,
  FONT_WEIGHTS,
  getFontOption,
} from "@/features/playground/config";
import { ALIGN_CLASSES } from "@/features/playground/lib/columns";
import { getByPath, isPlainObject, resolvePath } from "@/features/playground/lib/object-paths";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

import { inferRowType } from "../infer-row-type";
import type { ExportInput } from "../types";

/** Inline data is capped so the exported file stays readable. */
const INLINE_ROW_LIMIT = 50;

const str = (value: string) => JSON.stringify(value);

/** `json` + ["data", "my items"] → `json.data["my items"]`. */
function renderAccess(root: string, keys: string[], { optional = false } = {}): string {
  return keys.reduce((code, key, index) => {
    const chain = optional && index > 0 ? "?." : "";
    return /^[A-Za-z_$][\w$]*$/.test(key)
      ? `${code}${chain || "."}${key}`
      : `${code}${chain}[${str(key)}]`;
  }, root);
}

/** Tailwind classes for a column's body cells (font, size, weight, color). */
export function getCellClassName(column: ColumnConfig): string {
  return [
    getFontOption(column.fontFamily).className,
    column.fontSize !== DEFAULT_FONT_SIZE && `text-[${column.fontSize}px]`,
    column.fontWeight !== DEFAULT_FONT_WEIGHT &&
      FONT_WEIGHTS.find((weight) => weight.value === column.fontWeight)?.className,
    column.textColor && `text-[${column.textColor}]`,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Written into the export when a column needs it, so cells match the preview.
 *
 * Note: this is a copy of `formatCellValue` — keep them in sync.
 */
const FORMAT_CELL_SOURCE = `/** Turns booleans, objects and empty values into display text. */
function formatCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

`;

/** React can't render booleans or objects directly. Checks every row, as values can be mixed. */
const needsFormatting = (column: ColumnConfig, rows: Row[]) =>
  rows.some((row) => {
    const value = getByPath(row, column.accessorKey);
    return typeof value === "boolean" || (typeof value === "object" && value !== null);
  });

/** The keys `path` goes through, from the first row that has it. */
function findKeys(rows: Row[], path: string): string[] | null {
  for (const row of rows) {
    const keys = resolvePath(row, path);
    if (keys) return keys;
  }
  return null;
}

type RenderColumnOptions = { id: string | null; isFormatted: boolean };

function renderColumn(
  column: ColumnConfig,
  rows: Row[],
  { id, isFormatted }: RenderColumnOptions,
): string {
  const props: string[] = [];

  // TanStack reads every dot as nesting, so keys that contain one need a function and an id.
  const keys = findKeys(rows, column.accessorKey);
  const hasDottedKey = keys?.some((key) => key.includes("."));
  if (hasDottedKey) id ??= column.accessorKey;

  if (id) props.push(`id: ${str(id)}`);
  props.push(`header: ${str(column.header)}`);
  if (!column.sortable) props.push("enableSorting: false");

  if (isFormatted) props.push("cell: (info) => formatCell(info.getValue())");

  const meta = [
    column.align !== "left" && `className: ${str(ALIGN_CLASSES[column.align])}`,
    getCellClassName(column) && `cellClassName: ${str(getCellClassName(column))}`,
    column.pin !== "none" && `pin: ${str(column.pin)}, width: ${column.width}`,
  ].filter(Boolean);
  if (meta.length) props.push(`meta: { ${meta.join(", ")} }`);

  const accessor =
    keys && hasDottedKey
      ? `(row) => ${renderAccess("row", keys, { optional: true })}`
      : str(column.accessorKey);

  return `  col.accessor(${accessor}, { ${props.join(", ")} }),`;
}

function renderColumns(columns: ColumnConfig[], rows: Row[], formatted: Set<ColumnConfig>): string {
  // Two columns on the same key need explicit ids.
  const seen = new Map<string, number>();

  return columns
    .map((column) => {
      const count = (seen.get(column.accessorKey) ?? 0) + 1;
      seen.set(column.accessorKey, count);
      return renderColumn(column, rows, {
        id: count > 1 ? `${column.accessorKey}_${count}` : null,
        isFormatted: formatted.has(column),
      });
    })
    .join("\n");
}

function renderData(source: DataSource, rows: Row[]): string {
  if (source.type === "api") return `const API_URL = ${str(source.url)};`;

  const inline = rows.slice(0, INLINE_ROW_LIMIT);
  const note =
    rows.length > INLINE_ROW_LIMIT
      ? `// First ${INLINE_ROW_LIMIT} of ${rows.length} rows — load the rest from your API.\n`
      : "";
  return `${note}const data: Row[] = ${JSON.stringify(inline, null, 2)};`;
}

function renderComponent(source: DataSource, rowIdProp: string): string {
  if (source.type !== "api") {
    return `export function ExampleTable() {
  return <DataTable data={data} columns={columns}${rowIdProp} />;
}`;
  }

  const dataKeys = source.dataKeys ?? source.dataPath.split(".").filter(Boolean);

  return `export function ExampleTable() {
  const [data, setData] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(API_URL)
      .then((response) => response.json())
      .then((json) => setData(${renderAccess("json", dataKeys)}))
      .catch((error) => console.error("Failed to load table data", error))
      .finally(() => setIsLoading(false));
  }, []);

  return <DataTable data={data} columns={columns} isLoading={isLoading}${rowIdProp} />;
}`;
}

/** Source of the exported `example-table.tsx`: row type, columns, data and usage. */
export function renderExampleTable({ columns, rows, source }: ExportInput): string {
  const googleFonts = [
    ...new Set(columns.map((column) => getFontOption(column.fontFamily).googleFont)),
  ].filter(Boolean);

  const hasId = rows.length > 0 && isPlainObject(rows[0]) && "id" in rows[0];
  const rowIdProp = hasId ? " getRowId={(row) => String(row.id)}" : "";

  // Reads every row, so do it once per column.
  const formatted = new Set(columns.filter((column) => needsFormatting(column, rows)));
  const formatCell = formatted.size ? FORMAT_CELL_SOURCE : "";

  return `"use client";

${googleFonts.length ? `// Fonts used: ${googleFonts.join(", ")} — load them in your app (next/font or Google Fonts).\n\n` : ""}${source.type === "api" ? 'import { useEffect, useState } from "react";\n\n' : ""}import { DataTable, createDataTableColumnHelper } from "@/components/data-table";

type Row = ${inferRowType(rows)};

${formatCell}const col = createDataTableColumnHelper<Row>();

// Defined outside the component so the reference stays stable between renders.
const columns = col.columns([
${renderColumns(columns, rows, formatted)}
]);

${renderData(source, rows)}

${renderComponent(source, rowIdProp)}
`;
}
