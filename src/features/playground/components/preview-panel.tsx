"use client";

import { DesktopIcon, DeviceMobileIcon, DeviceTabletIcon } from "@phosphor-icons/react";
import type { SortingState } from "@tanstack/react-table";
import { type KeyboardEvent, type MouseEvent, useMemo, useState } from "react";

import { type DataTableFilters, DataTable } from "@/components/data-table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { PREVIEW_ROW_LIMIT, PREVIEW_WIDTHS } from "../config";
import { keepValidFilters, keepValidSorting } from "../lib/column-filters";
import { toPreviewColumns } from "../lib/columns";
import { getPreviewTarget } from "../lib/preview-target";
import { useAppearanceStore } from "../store/use-appearance-store";
import { useColumnsStore } from "../store/use-columns-store";
import { useDataStore } from "../store/use-data-store";
import { openColumnSettings, openSettings } from "../store/use-panel-store";
import type { ColumnConfig } from "../types";
import { PreviewHighlight } from "./preview-highlight";
import { PreviewSheet } from "./preview-sheet";

type PreviewState = "rows" | "loading" | "empty";

const PREVIEW_STATES: { value: PreviewState; label: string }[] = [
  { value: "rows", label: "Rows" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
];

/** One click can't both sort a column and open its settings. */
type ClickMode = "edit" | "try";

const CLICK_MODES: { value: ClickMode; label: string; hint: string }[] = [
  { value: "edit", label: "Edit", hint: "Click a part of the table to edit it" },
  { value: "try", label: "Try", hint: "Click a column title to sort" },
];

type PreviewWidth = (typeof PREVIEW_WIDTHS)[number]["value"];

const WIDTH_ICONS: Record<PreviewWidth, typeof DesktopIcon> = {
  full: DesktopIcon,
  tablet: DeviceTabletIcon,
  mobile: DeviceMobileIcon,
};

const NO_ROWS: never[] = [];

/** What is sorted and filtered in the preview. A column with other data starts over. */
function usePreviewView(columns: ColumnConfig[]) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filters, setFilters] = useState<DataTableFilters>({});
  const [lastColumns, setLastColumns] = useState(columns);

  if (columns !== lastColumns) {
    setLastColumns(columns);
    setSorting(keepValidSorting(sorting, columns));
    setFilters(keepValidFilters(filters, lastColumns, columns));
  }
  return { sorting, onSortingChange: setSorting, filters, onFiltersChange: setFilters };
}

export function PreviewPanel() {
  const appearance = useAppearanceStore((state) => state.appearance);
  const columnConfigs = useColumnsStore((state) => state.columns);
  const rows = useDataStore((state) => state.rows);
  const isFetching = useDataStore((state) => state.apiStatus.state === "loading");
  const view = usePreviewView(columnConfigs);
  const [previewState, setPreviewState] = useState<PreviewState>("rows");
  const [previewWidth, setPreviewWidth] = useState<PreviewWidth>("full");
  const [clickMode, setClickMode] = useState<ClickMode>("edit");
  const tableWidth = PREVIEW_WIDTHS.find((option) => option.value === previewWidth)?.width;

  // Memoized: TanStack recomputes everything when columns or data change identity.
  const columns = useMemo(() => toPreviewColumns(columnConfigs), [columnConfigs]);
  // Without pagination, cap what we render so huge API responses stay snappy.
  const isCapped = !appearance.pagination && rows.length > PREVIEW_ROW_LIMIT;
  const visibleRows = useMemo(
    () => (isCapped ? rows.slice(0, PREVIEW_ROW_LIMIT) : rows),
    [rows, isCapped],
  );

  const isLoading = previewState === "loading" || isFetching;
  const data = previewState === "empty" ? NO_ROWS : visibleRows;

  const hasRows = !isLoading && data.length > 0;
  const isEditing = clickMode === "edit" && hasRows;
  const modeHint = CLICK_MODES.find((mode) => mode.value === clickMode)?.hint;
  const hasFilters = columnConfigs.some((column) => column.filter !== "none");
  const clickHint =
    clickMode === "try" ? getTryHint(modeHint, appearance.search, hasFilters) : modeHint;

  const handleEditClick = (event: MouseEvent) => {
    const target = getPreviewTarget(event.target as Element, columnConfigs);
    // Nothing to open. That leaves "Clear search", which should just work.
    if (!target) return;
    // Keeps the click from sorting or changing the page.
    event.preventDefault();
    event.stopPropagation();

    // Enter and Space arrive as clicks without a click count.
    const options = { focus: event.detail === 0 };
    if ("columnId" in target) {
      openColumnSettings(target.columnId, { ...options, setting: target.setting });
    } else openSettings(target.sectionId, options);

    // On smaller screens the controls now cover the lower half, maybe also what was clicked.
    requestAnimationFrame(() =>
      target.element.scrollIntoView({ block: "nearest", inline: "nearest" }),
    );
  };

  // Fields aren't buttons, so the keys that click a button have to be handled here.
  const handleEditKey = (event: KeyboardEvent) => {
    const { target, key } = event;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
    // Space is a letter in the search box. In the others it opens a list or a calendar.
    if (key === "Enter" || (key === " " && target.type !== "search")) {
      event.preventDefault();
      target.click();
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <h2 className="sr-only">Preview</h2>
      <div className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 bg-background px-4 py-2.5 sm:px-5">
        {/* Phones are narrower than every option, so choosing a width would do nothing there. */}
        <div className="hidden items-center gap-2.5 sm:flex">
          <span id="preview-width" className="text-sm font-semibold max-xl:sr-only">
            Width
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={previewWidth}
            onValueChange={(next) => next && setPreviewWidth(next as PreviewWidth)}
            aria-labelledby="preview-width"
          >
            {PREVIEW_WIDTHS.map(({ value, label }) => {
              const Icon = WIDTH_ICONS[value];
              return (
                <ToggleGroupItem key={value} value={value}>
                  <Icon className="max-xl:hidden" />
                  {label}
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </div>
        <div className="flex items-center gap-2.5 sm:ml-auto">
          <span id="preview-click" className="text-sm font-semibold max-sm:sr-only">
            Click to
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={clickMode}
            onValueChange={(next) => next && setClickMode(next as ClickMode)}
            aria-labelledby="preview-click"
          >
            {CLICK_MODES.map((mode) => (
              <ToggleGroupItem key={mode.value} value={mode.value}>
                {mode.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex items-center gap-2.5">
          <span id="preview-show" className="text-sm font-semibold max-xl:sr-only">
            Show
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={previewState}
            onValueChange={(next) => next && setPreviewState(next as PreviewState)}
            aria-labelledby="preview-show"
          >
            {PREVIEW_STATES.map((state) => (
              <ToggleGroupItem key={state.value} value={state.value}>
                {state.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <PreviewSheet
        tableWidth={tableWidth}
        caption={
          hasRows &&
          (isCapped
            ? `${clickHint}. ${appearance.search ? "Showing and searching" : "Showing"} the first ${PREVIEW_ROW_LIMIT} of ${rows.length} rows.`
            : clickHint)
        }
      >
        {/* table-scope: keeps the builder's own theme out of the user's table. */}
        <PreviewHighlight enabled={isEditing} columns={columnConfigs}>
          <div
            // A press opens a dropdown or puts the cursor in a field, before there is a click. So
            // the pointer goes through them, to the part they are in.
            className={cn(
              "table-scope",
              isEditing && "**:cursor-pointer [&_:is(input,select)]:pointer-events-none",
            )}
            onClickCapture={isEditing ? handleEditClick : undefined}
            onKeyDownCapture={isEditing ? handleEditKey : undefined}
          >
            <DataTable
              data={data}
              columns={columns}
              isLoading={isLoading}
              appearance={appearance}
              {...view}
            />
          </div>
        </PreviewHighlight>
      </PreviewSheet>
    </div>
  );
}

/** "Click a column title to sort, type in the search box or use the filters" */
function getTryHint(hint: string | undefined, hasSearch: boolean, hasFilters: boolean) {
  if (hasSearch && hasFilters) return `${hint}, type in the search box or use the filters`;
  if (hasSearch) return `${hint}, or type in the search box`;
  return hasFilters ? `${hint}, or use the filters` : hint;
}
