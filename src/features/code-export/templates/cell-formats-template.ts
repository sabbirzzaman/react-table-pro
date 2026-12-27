import {
  LANGUAGE,
  TIME_OPTIONS,
  getDateOptions,
  getNumberOptions,
} from "@/features/playground/lib/cell-formats";
import type { CellFormat, ColumnConfig } from "@/features/playground/types";

const str = (value: string) => JSON.stringify(value);

// Note: copies of the formats in `lib/cell-formats.tsx`, for the preview. Keep them in sync:
// `pnpm check:export` fails when they differ.

const NUMBER_SOURCE = `/** Shows a number, also one sent as text. Anything else stays as it is. */
function formatNumber(value: unknown, format: Intl.NumberFormat): string {
  const number = typeof value === "string" && value.trim() ? Number(value) : value;
  return typeof number === "number" && Number.isFinite(number)
    ? format.format(number)
    : formatCell(value);
}`;

const DATE_SOURCE = `/** "2026-10-14", with or without a time. */
const ISO_DATE =
  /^(\\d{4}-\\d{2}-\\d{2})(?:[T ](\\d{2}:\\d{2})(?::\\d{2}(?:\\.\\d+)?)?(?: ?(?:Z|[+-]\\d{2}(?::?\\d{2})?))?)?$/;

/**
 * Shows a date as it is written in the data, so no time zone can move it to another day.
 * Milliseconds are shown in UTC. Anything else stays as it is.
 */
function formatDate(
  value: unknown,
  format: Intl.DateTimeFormat,
  timeFormat?: Intl.DateTimeFormat,
): string {
  const written = typeof value === "string" ? ISO_DATE.exec(value) : null;
  const isTimestamp = value instanceof Date || (typeof value === "number" && value !== 0);
  if (!written && !isTimestamp) return formatCell(value);

  const [, day, time] = written ?? [];
  const date = new Date(written ? \`\${day}T\${time ?? "00:00"}Z\` : (value as number | Date));
  // Some browsers turn February 30 into March 2.
  const isReal = !Number.isNaN(date.getTime()) && (!day || date.toISOString().startsWith(day));
  if (!isReal) return formatCell(value);

  if (!timeFormat || (written && !time)) return format.format(date);
  // Some versions put a special space before AM and PM, and a server and a browser can differ.
  return \`\${format.format(date)}, \${timeFormat.format(date).replace("\\u202f", " ")}\`;
}`;

const BADGE_SOURCE = `type BadgesProps = {
  value: unknown;
  /** The color of each value. */
  colors?: Record<string, string>;
  /** For all other values. */
  otherColor: string;
};

/** A colored label, or one for each item of a list. */
function Badges({ value, colors = {}, otherColor }: BadgesProps) {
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
              color: \`color-mix(in oklab, \${color}, var(--dt-text))\`,
              backgroundColor: \`color-mix(in oklab, \${color} 15%, transparent)\`,
            }}
          >
            {text}
          </span>
        );
      })}
    </span>
  );
}`;

const LINK_SOURCE = `/** Where a link goes. The address comes from the data, so only web pages and emails count. */
function getHref(text: string): string | undefined {
  if (/^(https?:\\/\\/[^\\s/]|mailto:\\S)/i.test(text)) return text;
  return /^[^\\s@:/?#%&]+@[^\\s@:/?#%&]+\\.[^\\s@:/?#%&]+$/.test(text) ? \`mailto:\${text}\` : undefined;
}

/** A link to a page or an email. Anything else stays text. */
function CellLink({ value }: { value: unknown }) {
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
}`;

const BOOLEAN_SOURCE = `/** A check or a cross for true and false, yes and no, or 1 and 0. Anything else stays text. */
function YesNo({ value }: { value: unknown }) {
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
}`;

/** The code behind each format. Text needs none. */
export const FORMAT_SOURCES: Record<Exclude<CellFormat, "text">, string> = {
  number: NUMBER_SOURCE,
  currency: NUMBER_SOURCE,
  date: DATE_SOURCE,
  badge: BADGE_SOURCE,
  link: LINK_SOURCE,
  boolean: BOOLEAN_SOURCE,
};

type Constant = { name: string; value: string };

/** The number or date formats a column needs. Making one is slow, so all its cells share it. */
function getConstants(column: ColumnConfig): Constant[] {
  const { format, decimals, currency, dateStyle } = column;

  if (format === "number" || format === "currency") {
    const name = `${format === "currency" ? currency : "NUMBER"}_FORMAT`;
    const options = JSON.stringify(getNumberOptions(column));
    return [
      {
        name: decimals === null ? name : `${name}_${decimals}`,
        value: `new Intl.NumberFormat(LANGUAGE, ${options})`,
      },
    ];
  }
  if (format === "date") {
    const options = JSON.stringify(getDateOptions(dateStyle));
    return [
      {
        name: dateStyle === "long" ? "LONG_DATE_FORMAT" : "DATE_FORMAT",
        value: `new Intl.DateTimeFormat(LANGUAGE, ${options})`,
      },
      ...(dateStyle === "time"
        ? [
            {
              name: "TIME_FORMAT",
              value: `new Intl.DateTimeFormat(LANGUAGE, ${JSON.stringify(TIME_OPTIONS)})`,
            },
          ]
        : []),
    ];
  }
  return [];
}

/** The `cell` function of a column with a format. */
export function renderFormattedCell(column: ColumnConfig): string {
  const formats = getConstants(column).map(({ name }) => name);

  switch (column.format) {
    case "number":
    case "currency":
      return `(info) => formatNumber(info.getValue(), ${formats.join(", ")})`;
    case "date":
      return `(info) => formatDate(info.getValue(), ${formats.join(", ")})`;
    case "badge": {
      const hasColors = Object.keys(column.badgeColors).length > 0;
      const colors = hasColors ? ` colors={${JSON.stringify(column.badgeColors)}}` : "";
      return `(info) => <Badges value={info.getValue()}${colors} otherColor=${str(column.badgeColor)} />`;
    }
    case "link":
      return "(info) => <CellLink value={info.getValue()} />";
    case "boolean":
      return "(info) => <YesNo value={info.getValue()} />";
    default:
      return "(info) => formatCell(info.getValue())";
  }
}

/** Everything the formats of these columns need, and nothing for the formats they don't use. */
export function renderCellFormats(columns: ColumnConfig[]): string {
  const constants = new Map(
    columns.flatMap(getConstants).map(({ name, value }) => [name, value] as const),
  );
  const sources = new Set(
    columns.flatMap(({ format }) => (format === "text" ? [] : [FORMAT_SOURCES[format]])),
  );

  const language = constants.size
    ? `/** The language of numbers and dates. Fixed, so a server and a browser show the same text. */
const LANGUAGE = ${str(LANGUAGE)};
${[...constants].map(([name, value]) => `const ${name} = ${value};`).join("\n")}

`
    : "";
  return `${language}${[...sources].map((source) => `${source}\n\n`).join("")}`;
}
