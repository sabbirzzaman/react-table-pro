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

type PreviewState = "data" | "loading" | "empty";

const PREVIEW_STATES: { value: PreviewState; label: string }[] = [
  { value: "data", label: "Data" },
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
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [previewWidth, setPreviewWidth] = useState<PreviewWidth>("full");
  const canvasWidth = PREVIEW_WIDTHS.find((option) => option.value === previewWidth)?.width;

  // Memoized: TanStack recomputes everything when columns or data change identity.
  const columns = useMemo(() => toPreviewColumns(columnConfigs), [columnConfigs]);
  // Without pagination, cap what we render so huge API responses stay snappy.
  const isCapped = !appearance.pagination && rows.length > PREVIEW_ROW_LIMIT;
  const visibleRows = useMemo(
    () => (isCapped ? rows.slice(0, PREVIEW_ROW_LIMIT) : rows),
    [rows, isCapped],
  );

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-4 py-3 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold">Preview</h2>
          <p className="text-xs text-muted-foreground">
            {isCapped
              ? `Showing the first ${PREVIEW_ROW_LIMIT} of ${rows.length} rows.`
              : "Click a column header to sort."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={previewWidth}
            onValueChange={(next) => next && setPreviewWidth(next as PreviewWidth)}
            aria-label="Preview width"
          >
            {PREVIEW_WIDTHS.map(({ value, label }) => {
              const Icon = WIDTH_ICONS[value];
              return (
                <ToggleGroupItem key={value} value={value} aria-label={label} title={label}>
                  <Icon />
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={previewState}
            onValueChange={(next) => next && setPreviewState(next as PreviewState)}
          >
            {PREVIEW_STATES.map((state) => (
              <ToggleGroupItem key={state.value} value={state.value}>
                {state.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {/* Dotted canvas so the table's edges and radius are easy to see. */}
      <div className="flex-1 bg-muted/40 bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[16px_16px] p-4 sm:p-8">
        <div
          className="mx-auto max-w-5xl transition-[max-width] duration-300"
          style={canvasWidth ? { maxWidth: canvasWidth } : undefined}
        >
          <DataTable
            data={previewState === "empty" ? NO_ROWS : visibleRows}
            columns={columns}
            isLoading={previewState === "loading" || isFetching}
            appearance={appearance}
          />
        </div>
      </div>
    </div>
  );
}
