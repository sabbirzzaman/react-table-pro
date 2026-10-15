import type { CSSProperties } from "react";

import type { DataTableColumnDef } from "@/components/data-table";

import { DEFAULT_FONT_SIZE, DEFAULT_FONT_WEIGHT, getFontOption } from "../config";
import type { ColumnAlign, ColumnConfig, Row } from "../types";
import { formatCellValue, humanize } from "./format-value";
import { getByPath, getLeafPaths, getSampleValue } from "./object-paths";

/** How many columns to create automatically when new data is loaded. */
const AUTO_COLUMN_LIMIT = 8;

// Literal class names so Tailwind picks them up.
export const ALIGN_CLASSES: Record<ColumnAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

let idCounter = 0;
const nextColumnId = () => `col-${++idCounter}`;

export function createColumn(accessorKey: string, rows: Row[]): ColumnConfig {
  const sample = getSampleValue(rows, accessorKey);
  const isNumeric = typeof sample === "number";

  return {
    id: nextColumnId(),
    header: humanize(accessorKey),
    accessorKey,
    align: isNumeric ? "right" : "left",
    sortable: sample === undefined || typeof sample !== "object",
    fontFamily: "default",
    fontSize: DEFAULT_FONT_SIZE,
    fontWeight: DEFAULT_FONT_WEIGHT,
    textColor: "",
  };
}

export function createColumnsFromRows(rows: Row[]): ColumnConfig[] {
  return getLeafPaths(rows)
    .slice(0, AUTO_COLUMN_LIMIT)
    .map((key) => createColumn(key, rows));
}

export function getCellStyle(column: ColumnConfig): CSSProperties {
  return {
    fontFamily: getFontOption(column.fontFamily).css,
    fontSize: column.fontSize !== DEFAULT_FONT_SIZE ? column.fontSize : undefined,
    fontWeight: column.fontWeight !== DEFAULT_FONT_WEIGHT ? column.fontWeight : undefined,
    color: column.textColor || undefined,
  };
}

/** Builder config → TanStack column defs for the live preview. */
export function toPreviewColumns(columns: ColumnConfig[]): DataTableColumnDef<Row>[] {
  return columns.map((column) => ({
    id: column.id,
    accessorFn: (row) => getByPath(row, column.accessorKey),
    header: column.header,
    cell: (info) => formatCellValue(info.getValue()),
    enableSorting: column.sortable,
    meta: {
      className: ALIGN_CLASSES[column.align],
      cellStyle: getCellStyle(column),
    },
  }));
}
