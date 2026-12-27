import { getFilterChoices } from "@/components/data-table";
import {
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_WEIGHT,
  FILTER_CHOICE_LIMIT,
  FONT_WEIGHTS,
  getFontOption,
} from "@/features/playground/config";
import { ALIGN_CLASSES } from "@/features/playground/lib/columns";
import { getByPath, resolvePath } from "@/features/playground/lib/object-paths";
import type { ColumnConfig, Row } from "@/features/playground/types";

import { inferRowType } from "../infer-row-type";
import { hasPagedExample } from "../paged-example";
import type { ExportInput } from "../types";
import { renderCellFormats, renderFormattedCell } from "./cell-formats-template";
import { renderAccess } from "./render-access";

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

/**
 * React can't render booleans or objects directly. Checks every row, as values can be mixed.
 * The formats use the same function for values that don't fit.
 */
const needsFormatting = (column: ColumnConfig, rows: Row[]) =>
  column.format !== "text" ||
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

type RenderColumnOptions = { id: string | null; isFormatted: boolean; isPaged: boolean };

/** Everything a dropdown offers, for tables that only have the rows of one page. */
function renderFilterOptions(column: ColumnConfig, rows: Row[]): string {
  const choices = getFilterChoices(rows.map((row) => getByPath(row, column.accessorKey)));
  return `
// Found in the rows loaded so far. The table only has one page, so complete the list.
filterOptions: ${JSON.stringify(choices.slice(0, FILTER_CHOICE_LIMIT))}`;
}

function renderColumn(
  column: ColumnConfig,
  rows: Row[],
  { id, isFormatted, isPaged }: RenderColumnOptions,
): string {
  const props: string[] = [];

  // TanStack reads every dot as nesting, so keys that contain one need a function and an id.
  const keys = findKeys(rows, column.accessorKey);
  const hasDottedKey = keys?.some((key) => key.includes("."));
  if (hasDottedKey) id ??= column.accessorKey;

  if (id) props.push(`id: ${str(id)}`);
  props.push(`header: ${str(column.header)}`);
  if (!column.sortable) props.push("enableSorting: false");

  if (isFormatted) props.push(`cell: ${renderFormattedCell(column)}`);

  const meta = [
    column.align !== "left" && `className: ${str(ALIGN_CLASSES[column.align])}`,
    getCellClassName(column) && `cellClassName: ${str(getCellClassName(column))}`,
    column.pin !== "none" && `pin: ${str(column.pin)}, width: ${column.width}`,
    column.filter !== "none" && `filter: ${str(column.filter)}`,
    column.filter === "choice" && isPaged && renderFilterOptions(column, rows),
  ].filter(Boolean);
  if (meta.length) props.push(`meta: { ${meta.join(", ")} }`);

  const accessor =
    keys && hasDottedKey
      ? `(row) => ${renderAccess("row", keys, { optional: true })}`
      : str(column.accessorKey);

  return `  col.accessor(${accessor}, { ${props.join(", ")} }),`;
}

/** Only what TanStack wouldn't come up with itself: it turns "address.city" into "address_city". */
function getColumnId(key: string, count: number, isPaged: boolean): string | null {
  if (count > 1) return `${key}_${count}`;
  return isPaged && key.includes(".") ? key : null;
}

type RenderColumnsOptions = {
  formatted: Set<ColumnConfig>;
  /** The ids are sent to the API to sort by, so they have to be the data keys. */
  isPaged: boolean;
};

function renderColumns(
  columns: ColumnConfig[],
  rows: Row[],
  { formatted, isPaged }: RenderColumnsOptions,
): string {
  // Two columns on the same key need explicit ids.
  const seen = new Map<string, number>();

  return columns
    .map((column) => {
      const count = (seen.get(column.accessorKey) ?? 0) + 1;
      seen.set(column.accessorKey, count);
      return renderColumn(column, rows, {
        id: getColumnId(column.accessorKey, count, isPaged),
        isFormatted: formatted.has(column),
        isPaged,
      });
    })
    .join("\n");
}

/** The code for the row type and the columns, for the top of the example or a file of their own. */
export function renderColumnParts({ appearance, columns, rows, source }: ExportInput) {
  const googleFonts = [
    ...new Set(columns.map((column) => getFontOption(column.fontFamily).googleFont)),
  ].filter(Boolean);

  // Reads every row, so do it once per column.
  const formatted = new Set(columns.filter((column) => needsFormatting(column, rows)));
  const isPaged = hasPagedExample(appearance, source);

  return {
    fontNote: googleFonts.length
      ? `// Fonts used: ${googleFonts.join(", ")} — load them in your app (next/font or Google Fonts).\n\n`
      : "",
    iconImport: columns.some((column) => column.format === "boolean")
      ? 'import { CheckIcon, XIcon } from "@phosphor-icons/react";\n'
      : "",
    rowType: `type Row = ${inferRowType(rows)};\n`,
    columns: `${formatted.size ? FORMAT_CELL_SOURCE : ""}${renderCellFormats(columns)}const col = createDataTableColumnHelper<Row>();

// Defined outside the component so the reference stays stable between renders.
const columns = col.columns([
${renderColumns(columns, rows, { formatted, isPaged })}
]);
`,
  };
}

/** What other files can use. The column helper and the details of a format stay inside. */
const EXPORTED = /^(?=function (?!getHref\b)|const (?!ISO_DATE\b|col\b)|type Row\b)/gm;

/** Source of the exported `columns.tsx`: the row type, the formats and the columns. */
export function renderColumnsFile(input: ExportInput): string {
  const { fontNote, iconImport, rowType, columns } = renderColumnParts(input);

  return `"use client";

${fontNote}${iconImport}import { createDataTableColumnHelper } from "@/components/data-table";

${`${rowType}\n${columns}`.replace(EXPORTED, "export ")}`;
}
