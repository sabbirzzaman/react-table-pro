"use client";

import { type ReactNode, useMemo, useRef } from "react";

import { Button } from "@/components/ui/button";

import {
  CURRENCY_OPTIONS,
  DATE_STYLE_OPTIONS,
  DECIMAL_OPTIONS,
  FORMAT_OPTIONS,
} from "../../config";
import { getBadgeColors, getFormatFit } from "../../lib/format-fit";
import { useDataStore } from "../../store/use-data-store";
import type { CellFormat, ColumnConfig } from "../../types";
import { BadgeColorsControl } from "../controls/badge-colors-control";
import { SelectControl } from "../controls/select-control";

type FormatFieldsProps = {
  column: ColumnConfig;
  onChange: (patch: Partial<ColumnConfig>) => void;
};

const DESCRIPTIONS: Partial<Record<CellFormat, string>> = {
  link: "Web pages open in a new tab, emails in the mail app. Anything else stays text.",
  boolean: "A check for true, yes and 1. A cross for false, no and 0.",
};

const SUGGESTIONS: Partial<Record<CellFormat, string>> = {
  currency: "These look like amounts of money.",
  date: "These look like dates.",
  badge: "Only a few different values. Colors make them easy to tell apart.",
  link: "These look like links.",
  boolean: "These look like yes or no.",
};

const getLabel = (format: CellFormat) =>
  FORMAT_OPTIONS.find(({ value }) => value === format)?.label;

/** How a column shows its values, with the settings of the chosen format. */
export function FormatFields({ column, onChange }: FormatFieldsProps) {
  const { format, decimals, currency, dateStyle } = column;
  const rows = useDataStore((state) => state.rows);
  const ref = useRef<HTMLDivElement>(null);

  // Reads every row, so not on every change of a color.
  const fit = useMemo(() => getFormatFit(rows, column.accessorKey), [rows, column.accessorKey]);
  const { suggestion } = fit;

  const changeFormat = (next: CellFormat) => {
    // Colors that are already there are the user's own.
    const isNewBadge = next === "badge" && !Object.keys(column.badgeColors).length;
    onChange({
      format: next,
      ...(isNewBadge && { badgeColors: getBadgeColors(fit.badgeValues) }),
    });
  };

  const applySuggestion = () => {
    if (!suggestion) return;
    changeFormat(suggestion);
    // The clicked button is gone now, so keep the keyboard here.
    ref.current?.querySelector("button")?.focus();
  };

  return (
    <div ref={ref} className="space-y-4">
      <div className="space-y-2">
        <SelectControl
          label="Show as"
          value={format}
          // The current one stays in the list, also when the data has changed.
          options={FORMAT_OPTIONS.filter(
            ({ value }) => value === "text" || value === format || fit.formats.includes(value),
          )}
          onChange={(next) => changeFormat(next as CellFormat)}
          description={DESCRIPTIONS[format]}
        />
        {format === "text" && suggestion && (
          <p className="text-xs text-muted-foreground">
            {SUGGESTIONS[suggestion]}{" "}
            <Button
              variant="link"
              size="sm"
              className="h-auto border-0 p-0 text-xs underline touch:min-h-11"
              onClick={applySuggestion}
            >
              Use {getLabel(suggestion)}
            </Button>
          </p>
        )}
      </div>

      {format === "currency" && (
        <SelectControl
          label="Currency"
          value={currency}
          options={CURRENCY_OPTIONS}
          onChange={(next) => onChange({ currency: next })}
        />
      )}

      {(format === "number" || format === "currency") && (
        <SelectControl
          label="Decimals"
          value={String(decimals ?? "auto")}
          options={DECIMAL_OPTIONS}
          onChange={(next) => onChange({ decimals: next === "auto" ? null : Number(next) })}
          description={getDecimalsNote(format, decimals)}
        />
      )}

      {format === "date" && (
        <SelectControl
          label="Date style"
          value={dateStyle}
          // Without any times, "With time" would change nothing.
          options={DATE_STYLE_OPTIONS.filter(
            ({ value }) => value !== "time" || value === dateStyle || fit.hasTime,
          )}
          onChange={(next) => onChange({ dateStyle: next as ColumnConfig["dateStyle"] })}
          description={
            dateStyle === "time" && "The time as written in your data. Timestamps are in UTC."
          }
        />
      )}

      {format === "badge" && (
        <BadgeColorsControl
          values={fit.badgeValues}
          colors={column.badgeColors}
          onColorsChange={(badgeColors) => onChange({ badgeColors })}
          otherColor={column.badgeColor}
          onOtherColorChange={(badgeColor) => onChange({ badgeColor })}
        />
      )}
    </div>
  );
}

function getDecimalsNote(format: CellFormat, decimals: number | null): ReactNode {
  if (decimals !== null) return "Only rounds what you see, not your data";
  return format === "currency" ? "As many as the currency uses" : "As many as each number has";
}
