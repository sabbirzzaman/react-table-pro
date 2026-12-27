import { CheckIcon, XIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import type { ColumnConfig } from "../types";
import { formatCellValue as formatCell } from "./format-value";

/* -------------------------------------------------------------------------- */
/* Shared with the export                                                     */
/* -------------------------------------------------------------------------- */

/** The language of numbers and dates. It is written into the exported file too. */
export const LANGUAGE = "en-US";

type NumberSettings = Pick<ColumnConfig, "format" | "decimals" | "currency">;

/** How a number or an amount is shown. Without a number of decimals, all of them or the usual ones. */
export function getNumberOptions({
  format,
  decimals,
  currency,
}: NumberSettings): Intl.NumberFormatOptions {
  const isCurrency = format === "currency";
  return {
    ...(isCurrency && { style: "currency", currency }),
    ...(decimals !== null
      ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
      : !isCurrency && { maximumFractionDigits: 20 }),
  };
}

export const getDateOptions = (dateStyle: ColumnConfig["dateStyle"]) =>
  ({ dateStyle: dateStyle === "long" ? "long" : "medium", timeZone: "UTC" }) as const;

export const TIME_OPTIONS = { timeStyle: "short", timeZone: "UTC" } as const;

/* -------------------------------------------------------------------------- */
/* The formats                                                                */
/* -------------------------------------------------------------------------- */

// Note: the code exporter writes a copy of everything below, up to `getCellRenderer`.
// `pnpm check:export` fails when the two differ.

/** Shows a number, also one sent as text. Anything else stays as it is. */
export function formatNumber(value: unknown, format: Intl.NumberFormat): string {
  const number = typeof value === "string" && value.trim() ? Number(value) : value;
  return typeof number === "number" && Number.isFinite(number)
    ? format.format(number)
    : formatCell(value);
}

/** "2026-10-14", with or without a time. */
const ISO_DATE =
  /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(?: ?(?:Z|[+-]\d{2}(?::?\d{2})?))?)?$/;

/**
 * Shows a date as it is written in the data, so no time zone can move it to another day.
 * Milliseconds are shown in UTC. Anything else stays as it is.
 */
export function formatDate(
  value: unknown,
  format: Intl.DateTimeFormat,
  timeFormat?: Intl.DateTimeFormat,
): string {
  const written = typeof value === "string" ? ISO_DATE.exec(value) : null;
  const isTimestamp = value instanceof Date || (typeof value === "number" && value !== 0);
  if (!written && !isTimestamp) return formatCell(value);

  const [, day, time] = written ?? [];
  const date = new Date(written ? `${day}T${time ?? "00:00"}Z` : (value as number | Date));
  // Some browsers turn February 30 into March 2.
  const isReal = !Number.isNaN(date.getTime()) && (!day || date.toISOString().startsWith(day));
  if (!isReal) return formatCell(value);

  if (!timeFormat || (written && !time)) return format.format(date);
  // Some versions put a special space before AM and PM, and a server and a browser can differ.
  return `${format.format(date)}, ${timeFormat.format(date).replace("\u202f", " ")}`;
}

type BadgesProps = {
  value: unknown;
  /** The color of each value. */
  colors?: Record<string, string>;
  /** For all other values. */
  otherColor: string;
};

/** A colored label, or one for each item of a list. */
export function Badges({ value, colors = {}, otherColor }: BadgesProps) {
  const items: unknown[] = Array.isArray(value) ? value : [value];

  return (
    <span className="inline-flex flex-wrap gap-1">
      {items.map((item, index) => {
        const text = formatCell(item);
        if (!text.trim() || typeof item === "object") return text;
        const color = Object.hasOwn(colors, text) ? colors[text] : otherColor;

        return (
          <span
            key={index}
            className="rounded-full px-2 py-0.5 text-[0.875em]"
            // Mixed with the table's text color, so it reads on light and dark tables.
            style={{
              color: `color-mix(in oklab, ${color}, var(--dt-text))`,
              backgroundColor: `color-mix(in oklab, ${color} 15%, transparent)`,
            }}
          >
            {text}
          </span>
        );
      })}
    </span>
  );
}

/** Where a link goes. The address comes from the data, so only web pages and emails count. */
export function getHref(text: string): string | undefined {
  if (/^(https?:\/\/[^\s/]|mailto:\S)/i.test(text)) return text;
  return /^[^\s@:/?#%&]+@[^\s@:/?#%&]+\.[^\s@:/?#%&]+$/.test(text) ? `mailto:${text}` : undefined;
}

/** A link to a page or an email. Anything else stays text. */
export function CellLink({ value }: { value: unknown }) {
  const text = formatCell(value);
  const href = getHref(text.trim());
  if (!href) return text;

  return (
    <a
      href={href}
      target={/^http/i.test(href) ? "_blank" : undefined}
      rel="noreferrer"
      // The row can be clickable too.
      onClick={(event) => event.stopPropagation()}
      className="rounded underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40"
    >
      {text}
    </a>
  );
}

/** A check or a cross for true and false, yes and no, or 1 and 0. Anything else stays text. */
export function YesNo({ value }: { value: unknown }) {
  const text = formatCell(value);
  const isYes = /^(true|yes|1)$/i.test(text);
  if (!isYes && !/^(false|no|0)$/i.test(text)) return text;

  const Icon = isYes ? CheckIcon : XIcon;
  return (
    <Icon
      size={16}
      weight="bold"
      role="img"
      aria-label={isYes ? "Yes" : "No"}
      className={isYes ? "inline" : "inline text-(--dt-text-muted)"}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Preview                                                                    */
/* -------------------------------------------------------------------------- */

/** What the preview shows for the values of a column. */
export function getCellRenderer(column: ColumnConfig): (value: unknown) => ReactNode {
  const { format, dateStyle, badgeColors, badgeColor } = column;

  if (format === "number" || format === "currency") {
    // Making a format is slow, so all cells share it.
    const numberFormat = new Intl.NumberFormat(LANGUAGE, getNumberOptions(column));
    return (value) => formatNumber(value, numberFormat);
  }
  if (format === "date") {
    const dateFormat = new Intl.DateTimeFormat(LANGUAGE, getDateOptions(dateStyle));
    const timeFormat =
      dateStyle === "time" ? new Intl.DateTimeFormat(LANGUAGE, TIME_OPTIONS) : undefined;
    return (value) => formatDate(value, dateFormat, timeFormat);
  }

  return function renderValue(value) {
    if (format === "badge") {
      return <Badges value={value} colors={badgeColors} otherColor={badgeColor} />;
    }
    if (format === "link") return <CellLink value={value} />;
    if (format === "boolean") return <YesNo value={value} />;
    return formatCell(value);
  };
}
