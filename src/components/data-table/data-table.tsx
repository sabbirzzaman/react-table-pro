"use client";

import { CaretDownIcon, CaretUpDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import {
  type Header,
  type OnChangeFn,
  type PaginationState,
  type RowData,
  type SortingState,
  FlexRender,
  useTable,
} from "@tanstack/react-table";
import { type ReactNode, useState } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

import {
  type TableAppearance,
  type TableClasses,
  defaultAppearance,
  getAppearanceStyle,
  getTableClasses,
  hasFooter,
} from "./appearance";
import { DataTableFooter } from "./data-table-footer";
import { DataTableEmpty, DataTableLoading } from "./data-table-states";
import { type PinInfo, getPinLayout, sortByPin } from "./pinning";
import {
  type DataTableColumnDef,
  type DataTableFeatures,
  dataTableFeatures,
} from "./table-features";

// Stable fallback — a new `[]` every render would invalidate TanStack's row models.
const EMPTY_DATA: never[] = [];

/** Server-side pagination: `data` is the current page, `total` the full row count. */
export type DataTableServerPagination = {
  /** 1-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export type DataTableProps<TData extends RowData> = {
  data: TData[] | undefined;
  columns: DataTableColumnDef<TData>[];
  isLoading?: boolean;
  /** Visual settings. Missing keys fall back to `defaultAppearance`. */
  appearance?: Partial<TableAppearance>;
  /**
   * Controlled sorting — omit both to let the table sort on its own.
   * Together with `pagination`, rows stay in the order they arrive: the server sorts.
   */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Omit to paginate `data` on the client (when `appearance.pagination` is on). */
  pagination?: DataTableServerPagination;
  getRowId?: (row: TData, index: number) => string;
  onRowClick?: (row: TData) => void;
  emptyState?: ReactNode;
  className?: string;
};

export function DataTable<TData extends RowData>({
  data,
  columns,
  isLoading = false,
  appearance: appearanceOverrides,
  sorting,
  onSortingChange,
  pagination,
  getRowId,
  onRowClick,
  emptyState,
  className,
}: DataTableProps<TData>) {
  const appearance = { ...defaultAppearance, ...appearanceOverrides };
  const classes = getTableClasses(appearance);

  // Client pagination keeps its own page; clamp it in case data or page size shrank.
  const [pageIndex, setPageIndex] = useState(0);
  const clientPageCount = Math.max(1, Math.ceil((data?.length ?? 0) / appearance.pageSize));
  const paginationState: PaginationState = pagination
    ? { pageIndex: pagination.page - 1, pageSize: pagination.pageSize }
    : { pageIndex: Math.min(pageIndex, clientPageCount - 1), pageSize: appearance.pageSize };

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? EMPTY_DATA,
    getRowId,
    state: { ...(sorting ? { sorting } : {}), pagination: paginationState },
    ...(onSortingChange ? { onSortingChange } : {}),
    // Whoever controls the pages also sorts: sorting here would only reorder one page.
    manualSorting: !!pagination && !!onSortingChange,
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater(paginationState) : updater;
      if (pagination) pagination.onPageChange(next.pageIndex + 1);
      else setPageIndex(next.pageIndex);
    },
    manualPagination: !!pagination,
    rowCount: pagination?.total,
  });

  const rows = appearance.pagination
    ? table.getRowModel().rows
    : table.getPrePaginatedRowModel().rows;

  // Sticky offsets for columns with `meta.pin`; pinned columns render first/last.
  const pinLayout = getPinLayout(sortByPin(table.getAllLeafColumns(), (column) => column));
  const pinClassName = (pin: PinInfo | undefined, part: "head" | "cell") =>
    pin &&
    cn(
      part === "head" ? classes.pinnedHead : classes.pinnedCell,
      pin.edge === "start" && classes.pinnedStartEdge,
      pin.edge === "end" && classes.pinnedEndEdge,
    );

  const footer = hasFooter(appearance) && (
    <DataTableFooter
      appearance={appearance}
      classes={classes}
      page={paginationState.pageIndex + 1}
      pageSize={paginationState.pageSize}
      total={table.getRowCount()}
      onPageChange={(page) => table.setPageIndex(page - 1)}
    />
  );

  let content: ReactNode;

  if (isLoading) {
    content = <DataTableLoading />;
  } else if (!rows.length) {
    content = (
      <>
        {emptyState ?? <DataTableEmpty />}
        {/* A page past the end: keep the page buttons, so there is a way back. */}
        {appearance.pagination && pagination && pagination.total > 0 && footer}
      </>
    );
  } else {
    content = (
      <>
        <Table className={classes.table}>
          <TableHeader className={classes.header}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className={classes.headerRow}>
                {sortByPin(headerGroup.headers, (header) => header.column).map((header) => {
                  const pin = pinLayout.get(header.column.id);

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={getAriaSort(header)}
                      style={pin?.style}
                      className={cn(
                        classes.head,
                        pinClassName(pin, "head"),
                        header.column.columnDef.meta?.className,
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <HeaderContent header={header} classes={classes} />
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {rows.map((row, index) => {
              const isLastRow = index === rows.length - 1;

              return (
                <TableRow
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(classes.row, onRowClick ? "cursor-pointer" : "cursor-default")}
                >
                  {sortByPin(row.getAllCells(), (cell) => cell.column).map((cell) => {
                    const meta = cell.column.columnDef.meta;
                    const pin = pinLayout.get(cell.column.id);

                    return (
                      <TableCell
                        key={cell.id}
                        style={{ ...meta?.cellStyle, ...pin?.style }}
                        className={cn(
                          classes.cell,
                          isLastRow && classes.lastRowCell,
                          pinClassName(pin, "cell"),
                          meta?.className,
                          meta?.cellClassName,
                        )}
                      >
                        <FlexRender cell={cell} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {footer}
      </>
    );
  }

  return (
    <div style={getAppearanceStyle(appearance)} className={cn(classes.wrapper, className)}>
      {content}
    </div>
  );
}

function HeaderContent<TData extends RowData>({
  header,
  classes,
}: {
  header: Header<DataTableFeatures, TData, unknown>;
  classes: TableClasses;
}) {
  const label = <FlexRender header={header} />;

  if (!header.column.getCanSort()) return label;

  const sorted = header.column.getIsSorted();
  const SortIcon =
    sorted === "asc" ? CaretUpIcon : sorted === "desc" ? CaretDownIcon : CaretUpDownIcon;

  return (
    <button
      type="button"
      onClick={header.column.getToggleSortingHandler()}
      className={classes.sortButton}
    >
      {label}
      <SortIcon
        size={14}
        weight="bold"
        className={cn(sorted ? "text-(--dt-primary)" : "text-(--dt-header-text)/50")}
      />
    </button>
  );
}

function getAriaSort<TData extends RowData>(header: Header<DataTableFeatures, TData, unknown>) {
  const sorted = header.column.getIsSorted();
  if (sorted === "asc") return "ascending";
  if (sorted === "desc") return "descending";
  return header.column.getCanSort() ? "none" : undefined;
}
