import type { TableVariant } from "@/components/data-table";

import type { FontId } from "./types";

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

export const BORDER_PRESETS = ["#f1f5f9", "#e5e7eb", "#e2e8f0", "#d4d4d8", "#cbd5e1", "#a1a1aa"];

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
