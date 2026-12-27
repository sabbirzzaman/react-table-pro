import type { CSSProperties } from "react";

import { DEFAULT_PIN_WIDTH, type DataTableColumnDef } from "@/components/data-table";

import {
  DEFAULT_BADGE_COLOR,
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_WEIGHT,
  getFontOption,
} from "../config";
import type { ColumnAlign, ColumnConfig, Row } from "../types";
import { getCellRenderer } from "./cell-formats";
import { humanize } from "./format-value";
import { getByPath, getLeafPaths, getSampleValue } from "./object-paths";

/** How many columns to create automatically when new data is loaded. */
const AUTO_COLUMN_LIMIT = 8;

// Literal class names so Tailwind picks them up.
export const ALIGN_CLASSES: Record<ColumnAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

// Random rather than a counter: saved columns keep their ids across reloads,
// and a counter restarting at 1 would collide with them.
const nextColumnId = () => `col-${Math.random().toString(36).slice(2, 10)}`;

/** Fallbacks for column options (also fills in options missing from older saves). */
export const COLUMN_DEFAULTS: Omit<ColumnConfig, "id" | "header" | "accessorKey"> = {
  align: "left",
  sortable: true,
  filter: "none",
  format: "text",
  decimals: null,
  currency: "USD",
  dateStyle: "short",
  badgeColors: {},
  badgeColor: DEFAULT_BADGE_COLOR,
  fontFamily: "default",
  fontSize: DEFAULT_FONT_SIZE,
  fontWeight: DEFAULT_FONT_WEIGHT,
  textColor: "",
  pin: "none",
  width: DEFAULT_PIN_WIDTH,
};

/** The settings a new column starts with. */
function getInitialSettings(accessorKey: string, rows: Row[]): Omit<ColumnConfig, "id"> {
  const sample = getSampleValue(rows, accessorKey);
  const isNumeric = typeof sample === "number";

  return {
    ...COLUMN_DEFAULTS,
    header: humanize(accessorKey),
    accessorKey,
    align: isNumeric ? "right" : "left",
    sortable: sample === undefined || typeof sample !== "object",
  };
}

const getAutoKeys = (rows: Row[]) => getLeafPaths(rows).slice(0, AUTO_COLUMN_LIMIT);

export const getColumnTitle = (column?: ColumnConfig) => column?.header || "Untitled";

export const createColumn = (accessorKey: string, rows: Row[]): ColumnConfig => ({
  ...getInitialSettings(accessorKey, rows),
  id: nextColumnId(),
});

export const createColumnsFromRows = (rows: Row[]): ColumnConfig[] =>
  getAutoKeys(rows).map((key) => createColumn(key, rows));

/** Whether the columns differ from the ones made automatically for these rows. */
export function areColumnsEdited(columns: ColumnConfig[], rows: Row[]): boolean {
  const keys = getAutoKeys(rows);
  if (columns.length !== keys.length) return true;

  return columns.some((column, index) => {
    const initial = getInitialSettings(keys[index], rows);
    return (Object.keys(initial) as (keyof typeof initial)[]).some(
      // As text, because badge colors are an object.
      (key) => JSON.stringify(column[key]) !== JSON.stringify(initial[key]),
    );
  });
}

export function getCellStyle(column: ColumnConfig): CSSProperties {
  return {
    fontFamily: getFontOption(column.fontFamily).css,
    fontSize: column.fontSize !== DEFAULT_FONT_SIZE ? column.fontSize : undefined,
    fontWeight: column.fontWeight !== DEFAULT_FONT_WEIGHT ? column.fontWeight : undefined,
    color: column.textColor || undefined,
  };
}

/** TanStack remembers values by column id, so another data key needs another id. */
export const getPreviewColumnId = ({ id, accessorKey }: ColumnConfig) => `${id}:${accessorKey}`;

/** Builder config → TanStack column defs for the live preview. */
export function toPreviewColumns(columns: ColumnConfig[]): DataTableColumnDef<Row>[] {
  return columns.map((column) => {
    const renderCell = getCellRenderer(column);

    return {
      id: getPreviewColumnId(column),
      accessorFn: (row) => getByPath(row, column.accessorKey),
      header: column.header,
      cell: (info) => renderCell(info.getValue()),
      enableSorting: column.sortable,
      meta: {
        className: ALIGN_CLASSES[column.align],
        cellStyle: getCellStyle(column),
        ...(column.filter !== "none" && { filter: column.filter }),
        ...(column.pin !== "none" && { pin: column.pin, width: column.width }),
      },
    };
  });
}
