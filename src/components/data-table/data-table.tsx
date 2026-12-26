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
import { type ReactNode, useRef, useState } from "react";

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
import { DataTableSearch, searchFilterFn } from "./data-table-search";
import { DataTableEmpty, DataTableLoading, DataTableNoMatches } from "./data-table-states";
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

/** Controls the page only: the table still splits `data` into pages itself. */
export type DataTablePageControl = {
  /** 1-based. */
  page: number;
  onPageChange: (page: number) => void;
  // Server pages need both, so leaving out just one of them is a type error.
  pageSize?: undefined;
  total?: undefined;
};

export type DataTableProps<TData extends RowData> = {
  data: TData[] | undefined;
  columns: DataTableColumnDef<TData>[];
  isLoading?: boolean;
  /** Visual settings. Missing keys fall back to `defaultAppearance`. */
  appearance?: Partial<TableAppearance>;
  /**
   * Controlled sorting — omit both to let the table sort on its own.
   * With server pages, rows stay in the order they arrive: the server sorts.
   */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /**
   * Controlled search text (when `appearance.search` is on) — omit both to let the table
   * search on its own. With server pages the server searches, so the box needs `onSearchChange`.
   */
  search?: string;
  onSearchChange?: (search: string) => void;
  /**
   * Server pages, or just the page to show — omit to let the table keep its own page
   * (when `appearance.pagination` is on). If you also handle `onSortingChange` or
   * `onSearchChange`, go back to page 1 there.
   */
  pagination?: DataTableServerPagination | DataTablePageControl;
  getRowId?: (row: TData, index: number) => string;
  onRowClick?: (row: TData) => void;
  /** With server pages, it also replaces the "No matches" message. */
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
  search,
  onSearchChange,
  pagination,
  getRowId,
  onRowClick,
  emptyState,
  className,
}: DataTableProps<TData>) {
  const appearance = { ...defaultAppearance, ...appearanceOverrides };
  const classes = getTableClasses(appearance);

  // `pageSize` and not `total`, which can still be on its way.
  const isServer = pagination?.pageSize !== undefined;

  // With server pages, a search the server doesn't know about would only cover one page.
  const hasSearch = appearance.search && (!isServer || !!onSearchChange);
  const [ownSearch, setOwnSearch] = useState("");
  const searchText = search ?? ownSearch;
  const query = hasSearch ? searchText.trim() : "";
  const searchRef = useRef<HTMLInputElement>(null);

  const [ownSorting, setOwnSorting] = useState<SortingState>([]);

  // Past the end (fewer rows than before, or an old link) it shows the last page.
  const [ownPage, setOwnPage] = useState(1);
  const page = pagination?.page ?? ownPage;
  const clientPageCount = Math.max(1, Math.ceil((data?.length ?? 0) / appearance.pageSize));
  const paginationState: PaginationState = isServer
    ? { pageIndex: page - 1, pageSize: pagination.pageSize }
    : { pageIndex: Math.min(page, clientPageCount) - 1, pageSize: appearance.pageSize };

  const changePage = (next: number) => {
    if (pagination) pagination.onPageChange(next);
    else setOwnPage(next);
  };

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? EMPTY_DATA,
    getRowId,
    state: {
      sorting: sorting ?? ownSorting,
      globalFilter: query,
      pagination: paginationState,
    },
    onSortingChange: (updater) => {
      setOwnSorting(updater);
      // Whoever handles the change also picks the page.
      if (onSortingChange) onSortingChange(updater);
      else if (!isServer) changePage(1);
    },
    // The server sorts too: sorting here would only reorder one page.
    manualSorting: isServer && !!onSortingChange,
    globalFilterFn: searchFilterFn,
    // TanStack goes by a column's first value, and leaves out true/false and lists.
    getColumnCanGlobalFilter: () => true,
    manualFiltering: isServer,
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater(paginationState) : updater;
      changePage(next.pageIndex + 1);
    },
    // TanStack goes back to page 1 when new rows arrive, which would undo the page you pass.
    autoResetPageIndex: !pagination,
    manualPagination: isServer,
    rowCount: pagination?.total,
  });

  const rows = appearance.pagination
    ? table.getRowModel().rows
    : table.getPrePaginatedRowModel().rows;

  // The rows from before the last key: server pages show them until the new ones arrive.
  const [staleData, setStaleData] = useState<TData[]>();
  const isStale = isServer && data === staleData;

  const changeSearch = (next: string) => {
    setStaleData(data);
    setOwnSearch(next);
    if (onSearchChange) onSearchChange(next);
    else changePage(1);
  };
  const clearSearch = () => {
    changeSearch("");
    // The clicked button is gone now, so keep the keyboard in the box.
    searchRef.current?.focus();
  };

  const matchCount = table.getRowCount();
  const hasNoMatches =
    query !== "" && matchCount === 0 && (isServer ? !emptyState : !!data?.length);

  const searchStatus = rows.length ? getMatchLabel(matchCount) : hasNoMatches ? "No matches" : "";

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
      total={matchCount}
      onPageChange={(page) => table.setPageIndex(page - 1)}
    />
  );

  let content: ReactNode;

  if (isLoading) {
    content = <DataTableLoading />;
  } else if (!rows.length) {
    content = (
      <>
        {hasNoMatches ? (
          <DataTableNoMatches query={query} onClear={clearSearch} />
        ) : (
          (emptyState ?? <DataTableEmpty />)
        )}
        {/* A page past the end: keep the page buttons, so there is a way back. */}
        {appearance.pagination && matchCount > 0 && footer}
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
      {/* Outside the content, so it stays while the rows are replaced by a message. */}
      {hasSearch && (
        <DataTableSearch
          classes={classes}
          value={searchText}
          onChange={changeSearch}
          onClear={clearSearch}
          placeholder={appearance.searchPlaceholder}
          status={query && !isLoading && !isStale ? searchStatus : ""}
          inputRef={searchRef}
        />
      )}
      {content}
    </div>
  );
}

const getMatchLabel = (count: number) => `${count} ${count === 1 ? "match" : "matches"}`;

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
