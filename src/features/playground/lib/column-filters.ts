import type { SortingState } from "@tanstack/react-table";

import {
  type ColumnFilterKind,
  type DataTableFilters,
  getFilterChoices,
} from "@/components/data-table";

import type { ColumnConfig, Row } from "../types";
import { getPreviewColumnId } from "./columns";
import { getByPath } from "./object-paths";

export const isNumeric = (value: unknown) =>
  typeof value === "number" ||
  (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value)));

/** "2026-10-14…", "Oct 14, 2026", "Wed, 14 Oct 2026", "14 Oct 2026" or "10/14/2026". */
const DATE_TEXT =
  /^(\d{4}-\d{2}-\d{2}|(mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ ,.]|\d{1,2}[/ ][a-z\d]+[/ ,]+\d{4})/i;

/** Milliseconds, from 2001 to 2286. Smaller numbers are more likely amounts. */
export const isTimestamp = (value: number) => value >= 1e12 && value < 1e13;

/** JavaScript also reads "ORD-1042" as a date, so the text has to look like one too. */
function isDateLike(value: unknown) {
  if (typeof value === "number") return isTimestamp(value);
  return (
    typeof value === "string" && DATE_TEXT.test(value) && !Number.isNaN(new Date(value).getTime())
  );
}

/** The values of a column, without the empty ones. */
export const getColumnValues = (rows: Row[], accessorKey: string) =>
  rows
    .map((row) => getByPath(row, accessorKey))
    .filter((value) => value !== undefined && value !== null && value !== "");

export const isMostly = (values: unknown[], check: (value: unknown) => boolean) =>
  values.filter(check).length > values.length / 2;

type FilterFit = {
  /** The kinds of filter that make sense for the values. */
  kinds: ColumnFilterKind[];
  /** How many choices a dropdown would have. */
  choiceCount: number;
};

/** What a column can be filtered by. A few odd values, such as "n/a", don't matter. */
export function getFilterFit(rows: Row[], accessorKey: string): FilterFit {
  const values = getColumnValues(rows, accessorKey);
  const choiceCount = getFilterChoices(values).length;
  const kinds: ColumnFilterKind[] = [];
  if (choiceCount > 0) kinds.push("choice");
  if (isMostly(values, isNumeric)) kinds.push("number");
  if (isMostly(values, isDateLike)) kinds.push("date");
  return { kinds, choiceCount };
}

/** Leaves out the filters of columns that are gone, or have another data key or filter now. */
export function keepValidFilters(
  filters: DataTableFilters,
  before: ColumnConfig[],
  now: ColumnConfig[],
): DataTableFilters {
  const isSame = (id: string) => {
    const isId = (column: ColumnConfig) => getPreviewColumnId(column) === id;
    return now.find(isId)?.filter === before.find(isId)?.filter;
  };
  const kept = Object.entries(filters).filter(([id]) => isSame(id));
  return kept.length === Object.keys(filters).length ? filters : Object.fromEntries(kept);
}

/** Leaves out the sorting of columns that are gone or have another data key now. */
export function keepValidSorting(sorting: SortingState, now: ColumnConfig[]): SortingState {
  const kept = sorting.filter(({ id }) => now.some((column) => getPreviewColumnId(column) === id));
  return kept.length === sorting.length ? sorting : kept;
}
