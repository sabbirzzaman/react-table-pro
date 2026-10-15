"use client";

import {
  ArrowClockwiseIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CaretDownIcon,
  PlusIcon,
  PushPinIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  PIN_SHADOW_OPACITY_RANGE,
  PIN_SHADOW_SIZE_RANGE,
  SHADOW_COLOR_PRESETS,
} from "../../config";
import { useAppearanceStore } from "../../store/use-appearance-store";
import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import type { ColumnConfig } from "../../types";
import {
  AppearanceColorField,
  AppearanceSliderField,
  AppearanceSwitchField,
} from "../controls/appearance-fields";
import { ControlSection } from "../controls/control-section";
import { ColumnEditor } from "./column-editor";

export function ColumnsPanel() {
  const columns = useColumnsStore((state) => state.columns);
  const addColumn = useColumnsStore((state) => state.addColumn);
  const generateFromRows = useColumnsStore((state) => state.generateFromRows);
  const rows = useDataStore((state) => state.rows);
  const keys = useDataStore((state) => state.keys);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleAdd = () => {
    // Prefer a key that isn't shown yet.
    const usedKeys = new Set(columns.map((column) => column.accessorKey));
    const key = keys.find((candidate) => !usedKeys.has(candidate)) ?? keys[0];
    if (key) setExpandedId(addColumn(key, rows));
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <div>
          <h2 className="text-sm font-semibold">Columns</h2>
          <p className="text-xs text-muted-foreground">
            {columns.length} of {keys.length} keys shown
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            generateFromRows(rows);
            setExpandedId(null);
          }}
          title="Rebuild columns from the data's keys"
        >
          <ArrowClockwiseIcon data-icon="inline-start" />
          Regenerate
        </Button>
      </div>

      <div className="space-y-2 p-4">
        {columns.map((column, index) => (
          <ColumnItem
            key={column.id}
            column={column}
            isFirst={index === 0}
            isLast={index === columns.length - 1}
            isExpanded={expandedId === column.id}
            onToggle={() => setExpandedId(expandedId === column.id ? null : column.id)}
          />
        ))}

        {columns.length === 0 && (
          <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            No columns yet.
          </p>
        )}

        <Button
          variant="outline"
          className="w-full border-dashed"
          onClick={handleAdd}
          disabled={!keys.length}
        >
          <PlusIcon data-icon="inline-start" />
          Add column
        </Button>
      </div>

      <PinnedColumnsStyle hasPinned={columns.some((column) => column.pin !== "none")} />
    </div>
  );
}

/** Table-wide look of pinned columns — shown here, next to where columns get pinned. */
function PinnedColumnsStyle({ hasPinned }: { hasPinned: boolean }) {
  const pinShadow = useAppearanceStore((state) => state.appearance.pinShadow);

  return (
    <ControlSection title="Pinned columns">
      {!hasPinned && (
        <p className="text-xs text-muted-foreground">
          Pin a column (open it above → Pinning) to see these in the preview.
        </p>
      )}
      <AppearanceSwitchField
        field="pinDivider"
        label="Divider line"
        description="Border between pinned and scrolling columns"
      />
      <AppearanceSwitchField
        field="pinShadow"
        label="Shadow"
        description="Pinned columns cast a shadow over scrolling ones"
      />
      {pinShadow && (
        <>
          <AppearanceSliderField
            field="pinShadowSize"
            label="Shadow size"
            {...PIN_SHADOW_SIZE_RANGE}
          />
          <AppearanceSliderField
            field="pinShadowOpacity"
            label="Shadow strength"
            unit="%"
            {...PIN_SHADOW_OPACITY_RANGE}
          />
          <AppearanceColorField
            field="pinShadowColor"
            label="Shadow color"
            presets={SHADOW_COLOR_PRESETS}
          />
        </>
      )}
    </ControlSection>
  );
}

type ColumnItemProps = {
  column: ColumnConfig;
  isFirst: boolean;
  isLast: boolean;
  isExpanded: boolean;
  onToggle: () => void;
};

function ColumnItem({ column, isFirst, isLast, isExpanded, onToggle }: ColumnItemProps) {
  const moveColumn = useColumnsStore((state) => state.moveColumn);
  const removeColumn = useColumnsStore((state) => state.removeColumn);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-background",
        isExpanded && "border-primary/40 shadow-sm",
      )}
    >
      <div className="flex items-center gap-1 py-1.5 pr-1.5 pl-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-2 text-left outline-none"
        >
          <CaretDownIcon
            size={14}
            className={cn(
              "shrink-0 text-muted-foreground transition-transform",
              !isExpanded && "-rotate-90",
            )}
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {column.header || "Untitled"}
            </span>
            <span className="flex items-center gap-1 truncate font-mono text-xs text-muted-foreground">
              {column.pin !== "none" && (
                <PushPinIcon
                  size={12}
                  weight="fill"
                  className="shrink-0 text-primary"
                  aria-label={`Pinned ${column.pin === "start" ? "left" : "right"}`}
                />
              )}
              <span className="truncate">{column.accessorKey}</span>
            </span>
          </span>
        </button>

        <Button
          variant="ghost"
          size="icon-xs"
          disabled={isFirst}
          onClick={() => moveColumn(column.id, -1)}
          aria-label="Move up"
        >
          <ArrowUpIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-xs"
          disabled={isLast}
          onClick={() => moveColumn(column.id, 1)}
          aria-label="Move down"
        >
          <ArrowDownIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => removeColumn(column.id)}
          aria-label="Delete column"
          className="text-muted-foreground hover:text-destructive"
        >
          <TrashIcon />
        </Button>
      </div>

      {isExpanded && <ColumnEditor column={column} />}
    </div>
  );
}
