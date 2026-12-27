import {
  type PaginationButtonShape,
  type PaginationButtonStyle,
  type RowHoverStyle,
  type SearchWidth,
  type TableAppearance,
  type TableVariant,
  type TotalStyle,
  defaultAppearance,
} from "@/components/data-table";

import type { CellFormat, ColumnConfig, FontId } from "./types";

export type ThemeMode = "light" | "dark";

/*
 * Quick-pick swatches for the color controls. Eight at most (one full row), and each
 * one clearly different from its neighbors: fine-tuning is what the color picker is for.
 */
export const PRIMARY_PRESETS = [
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#dc2626",
  "#ea580c",
  "#16a34a",
  "#0d9488",
  "#18181b",
];

/** Light or dark set, depending on the table's own background. */
export const BORDER_PRESETS: Record<ThemeMode, string[]> = {
  light: ["#e5e7eb", "#cbd5e1", "#94a3b8", "#0a0a0a", "#93c5fd", "#86efac", "#fca5a5", "#c4b5fd"],
  dark: ["#27272a", "#52525b", "#a1a1aa", "#fafafa", "#1d4ed8", "#15803d", "#b91c1c", "#6d28d9"],
};

/** Slider bounds for every numeric control, in px. */
export const RANGES = {
  borderRadius: { min: 0, max: 32, step: 1 },
  headerHeight: { min: 32, max: 72, step: 2 },
  rowHeight: { min: 32, max: 88, step: 2 },
  maxHeight: { min: 240, max: 720, step: 20 },
} as const;

export const VARIANT_OPTIONS: { value: TableVariant; label: string; description: string }[] = [
  { value: "plain", label: "Plain", description: "Row dividers only" },
  { value: "striped", label: "Striped", description: "Alternating rows" },
  { value: "bordered", label: "Bordered", description: "Every cell outlined" },
];

export const FONT_SIZE_RANGE = { min: 10, max: 24, step: 1 } as const;

export const DEFAULT_FONT_SIZE = 14;
export const DEFAULT_FONT_WEIGHT = 400;

export const FONT_WEIGHTS = [
  { value: 300, label: "Light", className: "font-light" },
  { value: 400, label: "Regular", className: "font-normal" },
  { value: 500, label: "Medium", className: "font-medium" },
  { value: 600, label: "Semibold", className: "font-semibold" },
  { value: 700, label: "Bold", className: "font-bold" },
] as const;

/**
 * Font choices for column cells.
 * - `css`: value used by the live preview (Google fonts come from next/font vars in layout.tsx).
 * - `className`: Tailwind class written into the exported code.
 * - `googleFont`: name the user needs to load in their own project.
 */
export const FONT_OPTIONS: {
  id: FontId;
  label: string;
  css?: string;
  className: string;
  googleFont?: string;
}[] = [
  { id: "default", label: "Default", className: "" },
  { id: "sans", label: "Theme sans", css: "var(--font-geist-sans)", className: "font-sans" },
  { id: "serif", label: "Theme serif", css: "ui-serif, Georgia, serif", className: "font-serif" },
  { id: "mono", label: "Theme mono", css: "var(--font-mono)", className: "font-mono" },
  {
    id: "inter",
    label: "Inter",
    css: "var(--font-inter), sans-serif",
    className: "font-['Inter',sans-serif]",
    googleFont: "Inter",
  },
  {
    id: "roboto",
    label: "Roboto",
    css: "var(--font-roboto), sans-serif",
    className: "font-['Roboto',sans-serif]",
    googleFont: "Roboto",
  },
  {
    id: "poppins",
    label: "Poppins",
    css: "var(--font-poppins), sans-serif",
    className: "font-['Poppins',sans-serif]",
    googleFont: "Poppins",
  },
  {
    id: "dm-sans",
    label: "DM Sans",
    css: "var(--font-dm-sans), sans-serif",
    className: "font-['DM_Sans',sans-serif]",
    googleFont: "DM Sans",
  },
  {
    id: "lora",
    label: "Lora",
    css: "var(--font-lora), serif",
    className: "font-['Lora',serif]",
    googleFont: "Lora",
  },
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    css: "var(--font-jetbrains-mono), monospace",
    className: "font-['JetBrains_Mono',monospace]",
    googleFont: "JetBrains Mono",
  },
];

export const getFontOption = (id: FontId) =>
  FONT_OPTIONS.find((font) => font.id === id) ?? FONT_OPTIONS[0];

/** Live preview stops rendering after this many rows (pagination comes later). */
export const PREVIEW_ROW_LIMIT = 100;

export const API_EXAMPLES = [
  { label: "DummyJSON users", url: "https://dummyjson.com/users?limit=20", dataPath: "users" },
  {
    label: "JSONPlaceholder users",
    url: "https://jsonplaceholder.typicode.com/users",
    dataPath: "",
  },
];

/** Surfaces for backgrounds, stripes, hover and footer. */
export const SURFACE_PRESETS: Record<ThemeMode, string[]> = {
  light: ["#ffffff", "#f1f5f9", "#d4d4d8", "#dbeafe", "#dcfce7", "#fef3c7", "#ffe4e6", "#ede9fe"],
  dark: ["#000000", "#18181b", "#3f3f46", "#172554", "#14432a", "#451a03", "#5a0f22", "#2e1065"],
};

export const HOVER_BAR_WIDTH_RANGE = { min: 2, max: 6, step: 1 } as const;

export const HOVER_STYLE_OPTIONS: { value: RowHoverStyle; label: string }[] = [
  { value: "fill", label: "Fill" },
  { value: "bar", label: "Accent bar" },
];

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export const PAGINATION_BUTTON_STYLES: { value: PaginationButtonStyle; label: string }[] = [
  { value: "outline", label: "Outline" },
  { value: "solid", label: "Solid" },
  { value: "soft", label: "Soft" },
];

export const PAGINATION_BUTTON_SHAPES: { value: PaginationButtonShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "pill", label: "Pill" },
];

export const SEARCH_WIDTH_OPTIONS: { value: SearchWidth; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "full", label: "Full" },
];

export const TOTAL_STYLE_OPTIONS: { value: TotalStyle; label: string }[] = [
  { value: "muted", label: "Muted" },
  { value: "emphasis", label: "Bold numbers" },
  { value: "badge", label: "Badge" },
];

/** The surface colors set by a table theme. */
export const TABLE_COLOR_KEYS = [
  "backgroundColor",
  "headerBackground",
  "headerBorderColor",
  "borderColor",
  "textColor",
  "headerTextColor",
  "stripeOddColor",
  "stripeEvenColor",
  "hoverColor",
  "footerBackground",
] as const satisfies (keyof TableAppearance)[];

export type TableColors = Pick<TableAppearance, (typeof TABLE_COLOR_KEYS)[number]>;

export const TABLE_COLOR_PRESETS: Record<ThemeMode, TableColors> = {
  light: {
    backgroundColor: defaultAppearance.backgroundColor,
    headerBackground: defaultAppearance.headerBackground,
    headerBorderColor: defaultAppearance.headerBorderColor,
    borderColor: defaultAppearance.borderColor,
    textColor: "",
    headerTextColor: "",
    stripeOddColor: defaultAppearance.stripeOddColor,
    stripeEvenColor: defaultAppearance.stripeEvenColor,
    hoverColor: defaultAppearance.hoverColor,
    footerBackground: defaultAppearance.footerBackground,
  },
  dark: {
    backgroundColor: "#09090b",
    headerBackground: "#18181b",
    headerBorderColor: "",
    borderColor: "#27272a",
    textColor: "",
    headerTextColor: "",
    stripeOddColor: "#09090b",
    stripeEvenColor: "#121214",
    hoverColor: "#1f1f23",
    footerBackground: "",
  },
};

/** Text swatches: neutrals from dark to light, then three inks. */
export const TEXT_PRESETS = [
  "#0a0a0a",
  "#334155",
  "#71717a",
  "#d4d4d8",
  "#fafafa",
  "#1d4ed8",
  "#15803d",
  "#b91c1c",
];

export type TableTheme = {
  id: string;
  label: string;
  /** Used unless the user picked a primary color of their own. */
  primaryColor: string;
  colors: TableColors;
};

/**
 * Ready-made looks in the Style panel. They set colors only, never sizes or layout.
 * The table marks its sorted column in the primary color, so that has to stand out on the header.
 */
export const TABLE_THEMES: TableTheme[] = [
  {
    id: "light",
    label: "Light",
    primaryColor: defaultAppearance.primaryColor,
    colors: TABLE_COLOR_PRESETS.light,
  },
  {
    id: "dark",
    label: "Dark",
    primaryColor: defaultAppearance.primaryColor,
    colors: TABLE_COLOR_PRESETS.dark,
  },
  {
    id: "ink",
    label: "Ink",
    primaryColor: "#cf430c",
    colors: {
      backgroundColor: "#ffffff",
      headerBackground: "#111111",
      headerBorderColor: "",
      borderColor: "#111111",
      textColor: "",
      headerTextColor: "#ffffff",
      stripeOddColor: "#ffffff",
      stripeEvenColor: "#ececec",
      hoverColor: "#ffec99",
      footerBackground: "",
    },
  },
  {
    id: "ledger",
    label: "Ledger",
    primaryColor: "#17663a",
    colors: {
      backgroundColor: "#fafdf9",
      headerBackground: "#d2e7d3",
      headerBorderColor: "#17663a",
      borderColor: "#c5dcc8",
      textColor: "#081a0f",
      headerTextColor: "#17663a",
      stripeOddColor: "#fafdf9",
      stripeEvenColor: "#e3f0e3",
      hoverColor: "#d2e7d3",
      footerBackground: "",
    },
  },
  {
    id: "brick",
    label: "Brick",
    primaryColor: "#a8371f",
    colors: {
      backgroundColor: "#fffaf8",
      headerBackground: "#f8ddd5",
      headerBorderColor: "#a8371f",
      borderColor: "#ebcdc4",
      textColor: "#30130c",
      headerTextColor: "#96301a",
      stripeOddColor: "#fffaf8",
      stripeEvenColor: "#fae7e1",
      hoverColor: "#f6d9d0",
      footerBackground: "",
    },
  },
  {
    id: "blueprint",
    label: "Blueprint",
    primaryColor: "#8fbcff",
    colors: {
      backgroundColor: "#10234a",
      headerBackground: "#1b3a75",
      headerBorderColor: "#8fbcff",
      borderColor: "#34548f",
      textColor: "#eaf1ff",
      headerTextColor: "#c4dbff",
      stripeOddColor: "#10234a",
      stripeEvenColor: "#162d5c",
      hoverColor: "#22437f",
      footerBackground: "",
    },
  },
];

export const DEFAULT_BADGE_COLOR = "#64748b";

/** Text on a badge is mixed with the table's text color, so all of these read well. */
export const BADGE_COLOR_PRESETS = [
  DEFAULT_BADGE_COLOR,
  "#16a34a",
  "#eab308",
  "#ea580c",
  "#dc2626",
  "#db2777",
  "#7c3aed",
  "#2563eb",
];

/** For values without a meaning we know. Green, yellow and red say something, so they come last. */
export const BADGE_COLORS = [
  "#2563eb", // blue
  "#7c3aed", // purple
  "#0d9488", // teal
  "#db2777", // pink
  "#ea580c", // orange
  "#92400e", // brown
  "#0891b2", // cyan
  "#65a30d", // lime
  "#c026d3", // magenta
  "#16a34a", // green
  "#eab308", // yellow
  "#dc2626", // red
];

/** The color people expect for common values. Lowercase, with spaces between words. */
export const BADGE_MEANINGS: { color: string; words: string[] }[] = [
  {
    color: "#16a34a",
    words: [
      "paid",
      "active",
      "success",
      "successful",
      "succeeded",
      "completed",
      "complete",
      "done",
      "approved",
      "delivered",
      "enabled",
      "online",
      "in stock",
      "available",
      "yes",
      "true",
    ],
  },
  {
    color: "#eab308",
    words: [
      "pending",
      "waiting",
      "processing",
      "in progress",
      "in review",
      "on hold",
      "paused",
      "warning",
      "low stock",
      "partial",
    ],
  },
  {
    color: "#dc2626",
    words: [
      "failed",
      "error",
      "rejected",
      "declined",
      "cancelled",
      "canceled",
      "blocked",
      "banned",
      "overdue",
      "expired",
      "unpaid",
      "offline",
      "out of stock",
      "unavailable",
      "no",
      "false",
    ],
  },
];

/** A longer list of values wouldn't be a list of statuses, and would fill the panel. */
export const BADGE_COLOR_LIMIT = 20;

/** Only the ones that fit a column's data are offered. */
export const FORMAT_OPTIONS: { value: CellFormat; label: string; hint: string }[] = [
  { value: "text", label: "Text", hint: "As in the data" },
  { value: "number", label: "Number", hint: "1,234" },
  { value: "currency", label: "Currency", hint: "$ or €" },
  { value: "date", label: "Date", hint: "Short or long" },
  { value: "badge", label: "Badge", hint: "Colored label" },
  { value: "link", label: "Link", hint: "Page or email" },
  { value: "boolean", label: "Yes or no", hint: "Check or cross" },
];

export const DECIMAL_OPTIONS = [
  { value: "auto", label: "Automatic" },
  ...["0", "1", "2", "3", "4"].map((value) => ({ value, label: value })),
];

export const DATE_STYLE_OPTIONS: {
  value: ColumnConfig["dateStyle"];
  label: string;
  hint: string;
}[] = [
  { value: "short", label: "Short", hint: "Oct 14, 2026" },
  { value: "long", label: "Long", hint: "October 14, 2026" },
  { value: "time", label: "With time", hint: "Oct 14, 2026, 2:30 PM" },
];

/** The most used ones. Any other code works in the exported file. */
export const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD", hint: "US dollar" },
  { value: "EUR", label: "EUR", hint: "Euro" },
  { value: "GBP", label: "GBP", hint: "British pound" },
  { value: "AED", label: "AED", hint: "UAE dirham" },
  { value: "AUD", label: "AUD", hint: "Australian dollar" },
  { value: "BDT", label: "BDT", hint: "Bangladeshi taka" },
  { value: "BRL", label: "BRL", hint: "Brazilian real" },
  { value: "CAD", label: "CAD", hint: "Canadian dollar" },
  { value: "CHF", label: "CHF", hint: "Swiss franc" },
  { value: "CNY", label: "CNY", hint: "Chinese yuan" },
  { value: "IDR", label: "IDR", hint: "Indonesian rupiah" },
  { value: "INR", label: "INR", hint: "Indian rupee" },
  { value: "JPY", label: "JPY", hint: "Japanese yen" },
  { value: "KRW", label: "KRW", hint: "South Korean won" },
  { value: "MXN", label: "MXN", hint: "Mexican peso" },
  { value: "NGN", label: "NGN", hint: "Nigerian naira" },
  { value: "PKR", label: "PKR", hint: "Pakistani rupee" },
  { value: "PLN", label: "PLN", hint: "Polish zloty" },
  { value: "SAR", label: "SAR", hint: "Saudi riyal" },
  { value: "SEK", label: "SEK", hint: "Swedish krona" },
  { value: "SGD", label: "SGD", hint: "Singapore dollar" },
  { value: "TRY", label: "TRY", hint: "Turkish lira" },
  { value: "ZAR", label: "ZAR", hint: "South African rand" },
];

/** Only the ones that fit a column's data are offered. */
export const FILTER_OPTIONS: { value: ColumnConfig["filter"]; label: string; hint?: string }[] = [
  { value: "none", label: "None" },
  { value: "choice", label: "Choice", hint: "A dropdown" },
  { value: "number", label: "Number range", hint: "From and to" },
  { value: "date", label: "Date range", hint: "From and to" },
];

/** A dropdown with more choices than this is no help, and would fill the exported file. */
export const FILTER_CHOICE_LIMIT = 50;

export const PIN_OPTIONS: { value: ColumnConfig["pin"]; label: string }[] = [
  { value: "none", label: "None" },
  { value: "start", label: "Left" },
  { value: "end", label: "Right" },
];

export const PIN_WIDTH_RANGE = { min: 80, max: 400, step: 10 } as const;

/** Preview canvas widths — narrow ones make the table scroll so pinning is visible. */
export const PREVIEW_WIDTHS = [
  { value: "full", label: "Desktop", width: undefined },
  { value: "tablet", label: "Tablet", width: 768 },
  { value: "mobile", label: "Mobile", width: 390 },
] as const;

export const PIN_SHADOW_SIZE_RANGE = { min: 4, max: 32, step: 1 } as const;
export const PIN_SHADOW_OPACITY_RANGE = { min: 5, max: 60, step: 1 } as const;
export const SHADOW_COLOR_PRESETS = ["#000000", "#475569", "#1e40af", "#6d28d9"];
