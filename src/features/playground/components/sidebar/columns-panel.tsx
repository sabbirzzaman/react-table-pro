"use client";

import {
  ArrowClockwiseIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CaretDownIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import type { ColumnConfig } from "../../types";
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
    </div>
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
            <span className="block truncate font-mono text-xs text-muted-foreground">
              {column.accessorKey}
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
