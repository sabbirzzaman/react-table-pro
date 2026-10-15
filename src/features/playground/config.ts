import {
  type PaginationButtonShape,
  type PaginationButtonStyle,
  type RowHoverStyle,
  type TableAppearance,
  type TableVariant,
  type TotalStyle,
  defaultAppearance,
} from "@/components/data-table";

import type { ColumnConfig, FontId } from "./types";

export type ThemeMode = "light" | "dark";

/** Quick-pick swatches shown under each color control. */
export const PRIMARY_PRESETS = [
  "#2563eb",
  "#4f46e5",
  "#7c3aed",
  "#db2777",
  "#e11d48",
  "#ea580c",
  "#16a34a",
  "#0d9488",
  "#18181b",
];

/** Swatches follow the dashboard theme — light surfaces in light mode, dark ones in dark mode. */
export const BORDER_PRESETS: Record<ThemeMode, string[]> = {
  light: ["#f1f5f9", "#e5e7eb", "#e2e8f0", "#d4d4d8", "#cbd5e1", "#a1a1aa"],
  dark: ["#18181b", "#27272a", "#2e2e33", "#3f3f46", "#52525b", "#334155"],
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
  { id: "sans", label: "Theme sans", css: "var(--font-sans)", className: "font-sans" },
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
  light: [
    "#ffffff",
    "#fafafa",
    "#f8fafc",
    "#f4f4f5",
    "#f1f5f9",
    "#eff6ff",
    "#f5f3ff",
    "#fdf2f8",
    "#ecfdf5",
  ],
  dark: [
    "#000000",
    "#09090b",
    "#0f0f11",
    "#121214",
    "#18181b",
    "#1f1f23",
    "#27272a",
    "#0f172a",
    "#1e1b2e",
  ],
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

export const TOTAL_STYLE_OPTIONS: { value: TotalStyle; label: string }[] = [
  { value: "muted", label: "Muted" },
  { value: "emphasis", label: "Bold numbers" },
  { value: "badge", label: "Badge" },
];

/** The surface colors swapped by the "Light table" / "Dark table" presets. */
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

/** Text swatches: darks for light tables, lights for dark tables. */
export const TEXT_PRESETS = ["#0a0a0a", "#334155", "#52525b", "#a1a1aa", "#e4e4e7", "#fafafa"];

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
export const SHADOW_COLOR_PRESETS = ["#000000", "#0f172a", "#334155", "#1e3a8a", "#4c1d95"];
