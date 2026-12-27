import { getFilterChoices } from "@/components/data-table";

import { BADGE_COLORS, BADGE_MEANINGS } from "../config";
import type { CellFormat, ColumnConfig, Row } from "../types";
import { LANGUAGE, formatDate, getDateOptions, getHref } from "./cell-formats";
import { getColumnValues, isMostly, isNumeric, isTimestamp } from "./column-filters";
import { humanize } from "./format-value";

const DATE_FORMAT = new Intl.DateTimeFormat(LANGUAGE, getDateOptions("short"));

/** Whether the date format changes the value. Other dates, such as "10/14/2026", stay as they are. */
const isDate = (value: unknown) =>
  typeof value === "number"
    ? isTimestamp(value)
    : typeof value === "string" && formatDate(value, DATE_FORMAT) !== value;

const isLink = (value: unknown) => typeof value === "string" && !!getHref(value.trim());

const isYesNo = (value: unknown) => /^(true|false|yes|no)$/i.test(String(value));

/** Words in a data key that mean money. A plain number could be anything. */
const MONEY = /\b(amount|balance|budget|cost|fee|income|price|revenue|salary)s?\b/i;

/** A column with at most this many different values is likely a status, a role or a category. */
const FEW_VALUES = 8;

export type FormatFit = {
  /** What the values can be shown as, apart from text. */
  formats: CellFormat[];
  /** The one that would suit them best, if that is clear. */
  suggestion: CellFormat | null;
  /** Every value a badge can show. */
  badgeValues: string[];
  /** Whether any of the dates has a time. */
  hasTime: boolean;
};

/** How a column can be shown. A few odd values, such as "n/a", don't matter. */
export function getFormatFit(rows: Row[], accessorKey: string): FormatFit {
  const values = getColumnValues(rows, accessorKey);
  const badgeValues = getFilterChoices(values);
  const formats = new Set<CellFormat>();

  if (isMostly(values, isNumeric)) formats.add("number").add("currency");
  if (isMostly(values, isDate)) formats.add("date");
  if (badgeValues.length) formats.add("badge");
  if (isMostly(values, isLink)) formats.add("link");
  // Many databases send 1 and 0. With any other number in there, they are just numbers.
  const isYesNoColumn = isMostly(values, isYesNo);
  const isBit = values.length > 0 && values.every((value) => /^[01]$/.test(String(value)));
  if (isYesNoColumn || isBit) formats.add("boolean");

  const getSuggestion = (): CellFormat | null => {
    if (isYesNoColumn) return "boolean";
    if (formats.has("date")) return "date";
    if (formats.has("link")) return "link";
    if (formats.has("number")) return MONEY.test(humanize(accessorKey)) ? "currency" : null;
    const isRepeated = badgeValues.length <= FEW_VALUES && values.length >= badgeValues.length * 2;
    return badgeValues.length > 1 && isRepeated ? "badge" : null;
  };

  return {
    formats: [...formats],
    suggestion: getSuggestion(),
    badgeValues,
    hasTime: values.some(
      (value) => isDate(value) && (typeof value === "number" || String(value).includes(":")),
    ),
  };
}

/**
 * A color for each value, all different, to start with: green for "paid", red for "failed".
 * Nothing when there are more values than colors, as some would look alike.
 */
export function getBadgeColors(values: string[]): Record<string, string> {
  if (values.length > BADGE_COLORS.length) return {};
  const colors = new Map<string, string>();
  const free = new Set(BADGE_COLORS);
  const give = (value: string, color: string) => {
    colors.set(value, color);
    free.delete(color);
  };

  // The ones with a meaning first, before another value takes their color.
  for (const value of values) {
    const word = value
      .trim()
      .toLowerCase()
      .replace(/[\s_-]+/g, " ");
    const color = BADGE_MEANINGS.find(({ words }) => words.includes(word))?.color;
    if (color && free.has(color)) give(value, color);
  }
  for (const value of values) {
    const [color] = free;
    if (!colors.has(value)) give(value, color);
  }
  // In the order of the values, as this ends up in the exported code.
  return Object.fromEntries(values.map((value) => [value, colors.get(value)!]));
}

/** The format settings to change when a column gets another data key. */
export function getFormatReset(
  { format, badgeColors }: ColumnConfig,
  rows: Row[],
  accessorKey: string,
): Partial<ColumnConfig> {
  const { formats, badgeValues } = getFormatFit(rows, accessorKey);
  const colors = Object.entries(badgeColors);
  const kept = colors.filter(([value]) => badgeValues.includes(value));

  if (format === "badge" && badgeValues.length && !kept.length) {
    return { badgeColors: getBadgeColors(badgeValues) };
  }
  return {
    ...(format !== "text" && !formats.includes(format) && { format: "text" }),
    ...(kept.length < colors.length && { badgeColors: Object.fromEntries(kept) }),
  };
}
