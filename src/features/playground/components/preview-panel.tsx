"use client";

import { DesktopIcon, DeviceMobileIcon, DeviceTabletIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

import { DataTable } from "@/components/data-table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { PREVIEW_ROW_LIMIT, PREVIEW_WIDTHS } from "../config";
import { toPreviewColumns } from "../lib/columns";
import { useAppearanceStore } from "../store/use-appearance-store";
import { useColumnsStore } from "../store/use-columns-store";
import { useDataStore } from "../store/use-data-store";
import { PreviewSheet } from "./preview-sheet";

type PreviewState = "rows" | "loading" | "empty";

const PREVIEW_STATES: { value: PreviewState; label: string }[] = [
  { value: "rows", label: "Rows" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
];

type PreviewWidth = (typeof PREVIEW_WIDTHS)[number]["value"];

const WIDTH_ICONS: Record<PreviewWidth, typeof DesktopIcon> = {
  full: DesktopIcon,
  tablet: DeviceTabletIcon,
  mobile: DeviceMobileIcon,
};

const NO_ROWS: never[] = [];

export function PreviewPanel() {
  const appearance = useAppearanceStore((state) => state.appearance);
  const columnConfigs = useColumnsStore((state) => state.columns);
  const rows = useDataStore((state) => state.rows);
  const isFetching = useDataStore((state) => state.apiStatus.state === "loading");
  const [previewState, setPreviewState] = useState<PreviewState>("rows");
  const [previewWidth, setPreviewWidth] = useState<PreviewWidth>("full");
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

  return (
    <div className="flex min-h-full flex-col">
      <h2 className="sr-only">Preview</h2>
      <div className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 bg-background px-4 py-2.5 sm:px-5">
        {/* Phones are narrower than every option, so choosing a width would do nothing there. */}
        <div className="hidden items-center gap-2.5 sm:flex">
          <span id="preview-width" className="text-sm font-semibold">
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
                  <Icon />
                  {label}
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </div>
        <div className="flex items-center gap-2.5">
          <span id="preview-show" className="text-sm font-semibold">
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
          !isLoading &&
          data.length > 0 &&
          (isCapped
            ? `Showing the first ${PREVIEW_ROW_LIMIT} of ${rows.length} rows`
            : "Click a column header to sort")
        }
      >
        {/* table-scope: keeps the builder's own theme out of the user's table. */}
        <div className="table-scope">
          <DataTable data={data} columns={columns} isLoading={isLoading} appearance={appearance} />
        </div>
      </PreviewSheet>
    </div>
  );
}
