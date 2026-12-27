"use client";

import { WarningIcon } from "@phosphor-icons/react";
import { type ReactNode, useMemo } from "react";

import { hasPagedExample } from "@/features/code-export";

import { FILTER_CHOICE_LIMIT, FILTER_OPTIONS } from "../../config";
import { getFilterFit } from "../../lib/column-filters";
import { useAppearanceStore } from "../../store/use-appearance-store";
import { useDataStore } from "../../store/use-data-store";
import type { ColumnConfig } from "../../types";
import { SelectControl } from "../controls/select-control";

type FilterFieldProps = {
  column: ColumnConfig;
  onChange: (filter: ColumnConfig["filter"]) => void;
};

/** The filter of a column. Offers what its data can be filtered by. */
export function FilterField({ column, onChange }: FilterFieldProps) {
  const rows = useDataStore((state) => state.rows);
  const isPaged = hasPagedExample(
    useAppearanceStore((state) => state.appearance),
    useDataStore((state) => state.source),
  );

  // Reads every row, so not on every key in the title.
  const fit = useMemo(() => getFilterFit(rows, column.accessorKey), [rows, column.accessorKey]);
  const options = FILTER_OPTIONS.filter(
    // A filter that is already on stays in the list, so it can be seen and turned off.
    ({ value }) => value === "none" || value === column.filter || fit.kinds.includes(value),
  );

  return (
    <div data-setting="filter" className="space-y-2">
      <SelectControl
        label="Filter"
        value={column.filter}
        options={options}
        onChange={(filter) => onChange(filter as ColumnConfig["filter"])}
        description={getDescription(column.filter, {
          choiceCount: fit.choiceCount,
          isPaged,
          hasKinds: fit.kinds.length > 0,
        })}
      />
      {column.filter === "choice" && fit.choiceCount > FILTER_CHOICE_LIMIT && (
        <p
          role="status"
          className="flex gap-2 border-2 bg-(--ink-yellow) px-3 py-2 text-xs text-(--step-style-foreground)"
        >
          <WarningIcon size={16} weight="bold" className="shrink-0" aria-hidden />
          <span>
            <strong className="font-semibold">That&apos;s a very long list.</strong> The search box
            is quicker for a column like this.
            {isPaged && ` The exported example only lists the first ${FILTER_CHOICE_LIMIT}.`}
          </span>
        </p>
      )}
    </div>
  );
}

function getDescription(
  filter: ColumnConfig["filter"],
  { choiceCount, isPaged, hasKinds }: { choiceCount: number; isPaged: boolean; hasKinds: boolean },
): ReactNode {
  if (filter === "none") {
    return hasKinds
      ? "Shows a filter for this column above the header"
      : "This column has no values to filter by";
  }
  if (filter !== "choice") return "Both ends count. An empty end means no limit.";

  const values = choiceCount === 1 ? "1 value" : `${choiceCount} different values`;
  return isPaged
    ? `Lists the ${values} in the rows you loaded. Your API may have more: complete the list in the exported example.`
    : `Lists the ${values} in your data`;
}
