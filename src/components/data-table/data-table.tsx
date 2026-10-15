"use client";

import { CaretDownIcon, CaretUpDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import {
  type Header,
  type OnChangeFn,
  type RowData,
  type SortingState,
  FlexRender,
  useTable,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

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
} from "./appearance";
import { DataTableEmpty, DataTableLoading } from "./data-table-states";
import {
  type DataTableColumnDef,
  type DataTableFeatures,
  dataTableFeatures,
} from "./table-features";

// Stable fallback — a new `[]` every render would invalidate TanStack's row models.
const EMPTY_DATA: never[] = [];

export type DataTableProps<TData extends RowData> = {
  data: TData[] | undefined;
  columns: DataTableColumnDef<TData>[];
  isLoading?: boolean;
  /** Visual settings. Missing keys fall back to `defaultAppearance`. */
  appearance?: Partial<TableAppearance>;
  /** Controlled sorting — omit both to let the table sort on its own. */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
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
  getRowId,
  onRowClick,
  emptyState,
  className,
}: DataTableProps<TData>) {
  const appearance = { ...defaultAppearance, ...appearanceOverrides };
  const classes = getTableClasses(appearance);

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? EMPTY_DATA,
    getRowId,
    ...(sorting ? { state: { sorting } } : {}),
    ...(onSortingChange ? { onSortingChange } : {}),
  });

  const rows = table.getRowModel().rows;

  let content: ReactNode;

  if (isLoading) {
    content = <DataTableLoading />;
  } else if (!rows.length) {
    content = emptyState ?? <DataTableEmpty />;
  } else {
    content = (
      <Table className={classes.table}>
        <TableHeader className={classes.header}>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className={classes.headerRow}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  aria-sort={getAriaSort(header)}
                  className={cn(classes.head, header.column.columnDef.meta?.className)}
                >
                  {header.isPlaceholder ? null : (
                    <HeaderContent header={header} classes={classes} />
                  )}
                </TableHead>
              ))}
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
                {row.getAllCells().map((cell) => {
                  const meta = cell.column.columnDef.meta;

                  return (
                    <TableCell
                      key={cell.id}
                      style={meta?.cellStyle}
                      className={cn(
                        classes.cell,
                        isLastRow && classes.lastRowCell,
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
        className={cn(sorted ? "text-(--dt-primary)" : "text-muted-foreground/50")}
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
