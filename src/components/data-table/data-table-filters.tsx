import { CaretDownIcon } from "@phosphor-icons/react";
import { type Column, type Row, type RowData, constructFilterFn } from "@tanstack/react-table";
import { type RefObject, useId, useMemo, useState, useTransition } from "react";

import type { TableClasses } from "./appearance";
import type { DataTableFeatures } from "./table-features";

// Note: the code exporter writes a copy of everything below — keep them in sync.

/** What a column can be filtered by. */
export type ColumnFilterKind = "choice" | "number" | "date";

/** One entry in a "choice" filter. An object shows another text than the value in the data. */
export type ColumnFilterOption = string | { value: string; label: string };

/** Both ends count. An end that is missing or empty means no limit on that side. */
export type DataTableFilterRange = { from?: string; to?: string };

/**
 * What is filtered by, per column id, e.g. `{ status: "paid", amount: { from: "100" } }`.
 * A text for a choice and a range for numbers and dates (`"2026-10-14"`).
 */
export type DataTableFilters = Record<string, string | DataTableFilterRange>;

/* -------------------------------------------------------------------------- */
/* Matching                                                                   */
/* -------------------------------------------------------------------------- */

export const isFilterSet = (filter: DataTableFilters[string] | undefined) =>
  typeof filter === "string" ? filter !== "" : !!(filter?.from || filter?.to);

/** The choices a value stands for: every item of a list, and nothing for objects. */
function getChoices(value: unknown): string[] {
  if (value === null || value === undefined || value === "") return [];
  if (Array.isArray(value)) return value.flatMap(getChoices);
  return typeof value === "object" ? [] : [String(value)];
}

/** Every choice in a column's values, in order. */
export const getFilterChoices = (values: unknown[]): string[] =>
  // A fixed language, so a server and a browser agree on the order.
  [...new Set(values.flatMap(getChoices))].sort((a, b) =>
    a.localeCompare(b, "en", { numeric: true }),
  );

/** Numbers can arrive as text. Anything else is no number, also "" and `null`. */
function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  return typeof value === "string" && value.trim() ? Number(value) : NaN;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;

/** The day of a date as "2026-10-14", or "" without one. Days in this form compare as text. */
function toDay(value: unknown): string {
  // The day as it is written, so the time zone can't move it to the one before or after.
  if (typeof value === "string" && ISO_DAY.test(value)) return value.slice(0, 10);
  if (!(value instanceof Date) && typeof value !== "number" && typeof value !== "string") return "";

  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";
  // Milliseconds have no written day. UTC, so it's the same one for everybody.
  if (typeof value !== "string") return date.toISOString().slice(0, 10);

  const pad = (part: number, length = 2) => String(part).padStart(length, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function isInRange(
  kind: Exclude<ColumnFilterKind, "choice">,
  value: unknown,
  { from, to }: DataTableFilterRange,
): boolean {
  if (kind === "date") {
    const first = toDay(from);
    const last = toDay(to);
    if (!first && !last) return true;
    const day = toDay(value);
    return day !== "" && (!first || day >= first) && (!last || day <= last);
  }

  const min = toNumber(from);
  const max = toNumber(to);
  if (Number.isNaN(min) && Number.isNaN(max)) return true;
  const number = toNumber(value);
  // Comparing with NaN is always false, so a missing limit has to be checked for.
  return !Number.isNaN(number) && !(number < min) && !(number > max);
}

/** Filters a column by the kind in its `meta.filter`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- works for the rows of any table
export const columnFilterFn = constructFilterFn<DataTableFeatures, any>({
  filter: (value: unknown, filter: DataTableFilters[string], row, columnId) => {
    const kind = row.table.getColumn(columnId)?.columnDef.meta?.filter;
    if (!kind) return true;
    // A filter of another kind, e.g. from an old link, is no filter.
    if (kind === "choice") return typeof filter !== "string" || getChoices(value).includes(filter);
    return typeof filter === "string" || isInRange(kind, value, filter);
  },
});

/* -------------------------------------------------------------------------- */
/* Controls                                                                   */
/* -------------------------------------------------------------------------- */

type FilterColumn<TData extends RowData> = Column<DataTableFeatures, TData, unknown>;

type DataTableFiltersProps<TData extends RowData> = {
  classes: TableClasses;
  columns: FilterColumn<TData>[];
  /** All rows, to find the choices in. */
  rows: Row<DataTableFeatures, TData>[];
  value: DataTableFilters;
  /** `isTyping` is true for a key in a number field, where more keys may follow. */
  onChange: (value: DataTableFilters, isTyping: boolean) => void;
  onClear: () => void;
  /** Read out by screen readers after a change. Leave it out if something else does that. */
  status?: string;
  groupRef: RefObject<HTMLDivElement | null>;
};

export function DataTableFilterControls<TData extends RowData>({
  classes,
  columns,
  rows,
  value,
  onChange,
  onClear,
  status,
  groupRef,
}: DataTableFiltersProps<TData>) {
  // Changes show at once. Redrawing the rows may take longer, and a new key interrupts it.
  const [typed, setTyped] = useState(value);
  const [isPending, startTransition] = useTransition();
  const shown = isPending ? typed : value;

  const change = (id: string, filter: DataTableFilters[string], isTyping = false) => {
    const next = { ...shown, [id]: filter };
    if (!isFilterSet(filter)) delete next[id];
    setTyped(next);
    startTransition(() => onChange(next, isTyping));
  };

  return (
    <div ref={groupRef} role="group" aria-label="Filters" className={classes.filters}>
      {columns.map((column) => {
        const { header, meta } = column.columnDef;
        const props = {
          classes,
          label: typeof header === "string" && header ? header : column.id,
        };
        const filter = shown[column.id];

        if (meta?.filter === "choice") {
          return (
            <ChoiceFilter
              key={column.id}
              {...props}
              column={column}
              rows={rows}
              value={typeof filter === "string" ? filter : ""}
              onChange={(next) => change(column.id, next)}
            />
          );
        }
        return (
          <RangeFilter
            key={column.id}
            {...props}
            type={meta?.filter === "date" ? "date" : "number"}
            value={typeof filter === "object" ? filter : {}}
            onChange={(next) => change(column.id, next, meta?.filter === "number")}
          />
        );
      })}

      {columns.some((column) => isFilterSet(shown[column.id])) && (
        <button type="button" onClick={onClear} className={classes.filterClear}>
          Clear filters
        </button>
      )}
      {status !== undefined && (
        <p role="status" className="sr-only">
          {status}
        </p>
      )}
    </div>
  );
}

type ChoiceFilterProps<TData extends RowData> = {
  classes: TableClasses;
  label: string;
  column: FilterColumn<TData>;
  rows: Row<DataTableFeatures, TData>[];
  value: string;
  onChange: (value: string) => void;
};

function ChoiceFilter<TData extends RowData>({
  classes,
  label,
  column,
  rows,
  value,
  onChange,
}: ChoiceFilterProps<TData>) {
  const id = useId();
  const given = column.columnDef.meta?.filterOptions;

  const options = useMemo(() => {
    if (given) {
      return given.map((option) =>
        typeof option === "string" ? { value: option, label: option } : option,
      );
    }
    const choices = getFilterChoices(rows.map((row) => row.getValue(column.id)));
    return choices.map((choice) => ({ value: choice, label: choice }));
  }, [given, rows, column.id]);

  // It can be missing, e.g. while the rows are still loading.
  const isMissing = value !== "" && !options.some((option) => option.value === value);

  return (
    <div className={classes.filter}>
      <label htmlFor={id} className={classes.filterLabel}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={classes.filterSelect}
        >
          <option value="">All</option>
          {isMissing && <option value={value}>{value}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <CaretDownIcon size={14} weight="bold" className={classes.filterCaret} />
      </div>
    </div>
  );
}

type RangeFilterProps = {
  classes: TableClasses;
  label: string;
  type: "number" | "date";
  value: DataTableFilterRange;
  onChange: (value: DataTableFilterRange) => void;
};

function RangeFilter({ classes, label, type, value, onChange }: RangeFilterProps) {
  const labelId = useId();
  const inputProps = {
    type,
    className: type === "date" ? classes.filterDate : classes.filterNumber,
  };

  return (
    <div role="group" aria-labelledby={labelId} className={classes.filter}>
      <span id={labelId} className={classes.filterLabel}>
        {label}
      </span>
      <div className={classes.filterRange}>
        <RangeInput
          {...inputProps}
          label={`${label}, from`}
          placeholder="From"
          value={value.from ?? ""}
          onChange={(from) => onChange({ ...value, from })}
        />
        <span aria-hidden>–</span>
        <RangeInput
          {...inputProps}
          label={`${label}, to`}
          placeholder="To"
          value={value.to ?? ""}
          onChange={(to) => onChange({ ...value, to })}
        />
      </div>
    </div>
  );
}

type RangeInputProps = {
  type: "number" | "date";
  className: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

function RangeInput({ type, className, label, placeholder, value, onChange }: RangeInputProps) {
  // While someone types 2026, a date field reports the years 0002, 0020 and 0202 first.
  const [unfinished, setUnfinished] = useState<string | null>(null);

  const change = (next: string) => {
    const isUnfinished = type === "date" && next !== "" && !/^[1-9]\d{3}-/.test(next);
    setUnfinished(isUnfinished ? next : null);
    if (!isUnfinished) onChange(next);
  };

  return (
    <input
      type={type}
      // Without it, decimals count as a mistake.
      step={type === "number" ? "any" : undefined}
      // Without it, a year can have six digits.
      max={type === "date" ? "9999-12-31" : undefined}
      value={unfinished ?? value}
      onChange={(event) => change(event.target.value)}
      onBlur={() => setUnfinished(null)}
      placeholder={placeholder}
      aria-label={label}
      className={className}
    />
  );
}
