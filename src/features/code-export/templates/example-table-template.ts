import {
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_WEIGHT,
  FONT_WEIGHTS,
  getFontOption,
} from "@/features/playground/config";
import { ALIGN_CLASSES } from "@/features/playground/lib/columns";
import { getSampleValue, isPlainObject } from "@/features/playground/lib/object-paths";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

import { inferRowType } from "../infer-row-type";
import type { ExportInput } from "../types";

/** Inline data is capped so the exported file stays readable. */
const INLINE_ROW_LIMIT = 50;

const str = (value: string) => JSON.stringify(value);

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

function renderColumn(column: ColumnConfig, rows: Row[], id: string | null): string {
  const sample = getSampleValue(rows, column.accessorKey);
  const props: string[] = [];

  if (id) props.push(`id: ${str(id)}`);
  props.push(`header: ${str(column.header)}`);
  if (!column.sortable) props.push("enableSorting: false");

  // React can't render booleans or objects directly.
  if (typeof sample === "boolean") props.push("cell: (info) => String(info.getValue())");
  else if (typeof sample === "object")
    props.push("cell: (info) => JSON.stringify(info.getValue())");

  const meta = [
    column.align !== "left" && `className: ${str(ALIGN_CLASSES[column.align])}`,
    getCellClassName(column) && `cellClassName: ${str(getCellClassName(column))}`,
    column.pin !== "none" && `pin: ${str(column.pin)}, width: ${column.width}`,
  ].filter(Boolean);
  if (meta.length) props.push(`meta: { ${meta.join(", ")} }`);

  return `  col.accessor(${str(column.accessorKey)}, { ${props.join(", ")} }),`;
}

function renderColumns(columns: ColumnConfig[], rows: Row[]): string {
  // Two columns on the same key need explicit ids.
  const seen = new Map<string, number>();

  return columns
    .map((column) => {
      const count = (seen.get(column.accessorKey) ?? 0) + 1;
      seen.set(column.accessorKey, count);
      return renderColumn(column, rows, count > 1 ? `${column.accessorKey}_${count}` : null);
    })
    .join("\n");
}

/** `data.items` → `json.data.items`, safe for keys that aren't identifiers. */
function renderPathAccess(path: string): string {
  return path
    .split(".")
    .filter(Boolean)
    .reduce(
      (code, key) => (/^[A-Za-z_$][\w$]*$/.test(key) ? `${code}.${key}` : `${code}[${str(key)}]`),
      "json",
    );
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

  return `export function ExampleTable() {
  const [data, setData] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(API_URL)
      .then((response) => response.json())
      .then((json) => setData(${renderPathAccess(source.dataPath)}))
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

  return `"use client";

${googleFonts.length ? `// Fonts used: ${googleFonts.join(", ")} — load them in your app (next/font or Google Fonts).\n\n` : ""}${source.type === "api" ? 'import { useEffect, useState } from "react";\n\n' : ""}import { DataTable, createDataTableColumnHelper } from "@/components/data-table";

type Row = ${inferRowType(rows)};

const col = createDataTableColumnHelper<Row>();

// Defined outside the component so the reference stays stable between renders.
const columns = col.columns([
${renderColumns(columns, rows)}
]);

${renderData(source, rows)}

${renderComponent(source, rowIdProp)}
`;
}
