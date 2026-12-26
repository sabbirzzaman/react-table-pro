import type { CSSProperties } from "react";

import type { ColumnPin } from "./pinning";
import {
  type ColumnDef,
  type RowData,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";

/** Per-column options read by <DataTable />. */
export type DataTableColumnMeta = {
  /** Applied to both the header cell and body cells of the column (e.g. alignment). */
  className?: string;
  /** Applied to body cells only (e.g. font, size, color). */
  cellClassName?: string;
  /** Inline styles for body cells — handy for runtime values Tailwind can't know ahead of time. */
  cellStyle?: CSSProperties;
  /** Keep the column visible while the table scrolls sideways. */
  pin?: ColumnPin;
  /** Fixed width (px) for a pinned column. Defaults to 160. */
  width?: number;
};

/**
 * TanStack Table v9 is tree-shaken by feature. Register new features here
 * (pagination, filtering, …) and every table built with <DataTable /> gets them.
 */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each column keeps its own value type
export type DataTableColumnDef<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>;

/**
 * Typed column helper bound to the DataTable feature set.
 *
 * @example
 * const col = createDataTableColumnHelper<User>();
 * const columns = col.columns([col.accessor("name", { header: "Name" })]);
 */
export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}
