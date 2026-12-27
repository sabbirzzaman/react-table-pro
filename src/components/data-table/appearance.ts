import type { CSSProperties } from "react";

import type { TotalFormat } from "./pagination";

/**
 * Visual configuration for <DataTable />.
 *
 * Colors become CSS variables (see `getAppearanceVars`) so the table restyles
 * instantly; structural options pick class names (see `getTableClasses`).
 * Optional colors use "" to mean "fall back to a related color".
 */
export type TableVariant = "plain" | "striped" | "bordered";
export type RowHoverStyle = "fill" | "bar";
export type PaginationButtonStyle = "outline" | "solid" | "soft";
export type PaginationButtonShape = "square" | "rounded" | "pill";
export type TotalStyle = "muted" | "emphasis" | "badge";
export type SearchWidth = "compact" | "full";

export type TableAppearance = {
  // Colors
  /** Accent: sort icons, active page, loader, hover bar fallback. */
  primaryColor: string;
  backgroundColor: string;
  headerBackground: string;
  /** Line under the header. "" = `borderColor`. */
  headerBorderColor: string;
  borderColor: string;
  /** Body text. "" = black or white, picked from `backgroundColor`. */
  textColor: string;
  /** Header labels. "" = muted version of the text color. */
  headerTextColor: string;

  // Layout
  variant: TableVariant;
  /** Used by the striped variant. */
  stripeOddColor: string;
  stripeEvenColor: string;
  /** Keeps the header visible while the body scrolls (uses `maxHeight`). */
  stickyHeader: boolean;
  maxHeight: number;

  // Row hover
  hoverStyle: RowHoverStyle;
  /** Row background on hover. "" = no background change. */
  hoverColor: string;
  /** Accent bar for the "bar" style. "" = `primaryColor`. */
  hoverBarColor: string;
  hoverBarWidth: number;

  // Pinned columns
  /** Line between pinned columns and the scrolling ones. */
  pinDivider: boolean;
  /** Shadow cast by pinned columns over the scrolling ones. */
  pinShadow: boolean;
  /** Blur (px); the offset is half of it. */
  pinShadowSize: number;
  pinShadowColor: string;
  /** 0–100. */
  pinShadowOpacity: number;

  // Sizing (px)
  borderRadius: number;
  rowHeight: number;
  headerHeight: number;

  // Search
  /** Shows a search box above the header. */
  search: boolean;
  searchPlaceholder: string;
  searchWidth: SearchWidth;

  // Footer
  pagination: boolean;
  pageSize: number;
  paginationButtonStyle: PaginationButtonStyle;
  paginationButtonShape: PaginationButtonShape;
  showTotal: boolean;
  totalFormat: TotalFormat;
  totalStyle: TotalStyle;
  /** "" = `backgroundColor`. */
  footerBackground: string;
};

export const defaultAppearance: TableAppearance = {
  primaryColor: "#2563eb",
  backgroundColor: "#ffffff",
  headerBackground: "#f8fafc",
  headerBorderColor: "",
  borderColor: "#e5e7eb",
  textColor: "",
  headerTextColor: "",

  variant: "plain",
  stripeOddColor: "#ffffff",
  stripeEvenColor: "#f8fafc",
  stickyHeader: false,
  maxHeight: 420,

  hoverStyle: "fill",
  hoverColor: "#f1f5f9",
  hoverBarColor: "",
  hoverBarWidth: 3,

  pinDivider: true,
  pinShadow: true,
  pinShadowSize: 12,
  pinShadowColor: "#000000",
  pinShadowOpacity: 15,

  borderRadius: 12,
  rowHeight: 52,
  headerHeight: 44,

  search: false,
  searchPlaceholder: "Search",
  searchWidth: "compact",

  pagination: true,
  pageSize: 10,
  paginationButtonStyle: "outline",
  paginationButtonShape: "rounded",
  showTotal: true,
  totalFormat: "range",
  totalStyle: "emphasis",
  footerBackground: "",
};

export const hasFooter = (appearance: TableAppearance) =>
  appearance.pagination || appearance.showTotal;

/** Relative luminance (0 = black, 1 = white) of a `#rrggbb` color. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isDarkColor = (hex: string) => luminance(hex) < 0.5;

/** Text color that reads on `background` — used when `textColor` is "". */
export const autoTextColor = (background: string) =>
  isDarkColor(background) ? "#fafafa" : "#0a0a0a";

/** Mixes two `#rrggbb` colors (`weight` of `a`) — for showing resolved colors in the UI. */
export function mixHex(a: string, b: string, weight: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(channel(a, i) * weight + channel(b, i) * (1 - weight)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** The text colors actually in effect, with "auto" values resolved to hex. */
export function resolveTextColors(a: TableAppearance) {
  const text = a.textColor || autoTextColor(a.backgroundColor);
  const muted = mixHex(text, a.backgroundColor, TEXT_MUTED_WEIGHT);
  return { text, muted, header: a.headerTextColor || muted };
}

const TEXT_MUTED_WEIGHT = 0.6;

/** Black or white, whichever reads better on `hex`. */
export const readableTextColor = (hex: string) => (luminance(hex) > 0.6 ? "#0a0a0a" : "#ffffff");

/**
 * CSS variables for the table wrapper. Only variables the current options use are
 * emitted, which also keeps the exported `theme` object short.
 * `pinning: false` drops pinned-column variables (the exporter knows when none are pinned).
 * `filters: true` adds the ones for column filters.
 */
export function getAppearanceVars(
  a: TableAppearance,
  { pinning = true, filters = false }: { pinning?: boolean; filters?: boolean } = {},
): Record<string, string> {
  const isBar = a.hoverStyle === "bar";
  const shadowOffset = Math.round(a.pinShadowSize / 2);

  return {
    "--dt-primary": a.primaryColor,
    "--dt-primary-foreground": readableTextColor(a.primaryColor),
    "--dt-primary-soft": "color-mix(in oklab, var(--dt-primary) 12%, transparent)",
    "--dt-bg": a.backgroundColor,
    "--dt-header-bg": a.headerBackground,
    "--dt-border": a.borderColor,
    "--dt-header-border": a.headerBorderColor || "var(--dt-border)",
    // Text follows the table's own background, not the app theme, so it always reads.
    "--dt-text": a.textColor || autoTextColor(a.backgroundColor),
    "--dt-text-muted": `color-mix(in oklab, var(--dt-text) ${TEXT_MUTED_WEIGHT * 100}%, var(--dt-bg))`,
    "--dt-header-text": a.headerTextColor || "var(--dt-text-muted)",
    ...(a.variant === "striped" && {
      "--dt-stripe-odd": a.stripeOddColor,
      "--dt-stripe-even": a.stripeEvenColor,
    }),
    ...(a.hoverColor && { "--dt-row-hover": a.hoverColor }),
    ...(isBar && {
      "--dt-hover-bar": a.hoverBarColor || "var(--dt-primary)",
      "--dt-hover-bar-width": `${a.hoverBarWidth}px`,
    }),
    ...(hasFooter(a) && { "--dt-footer-bg": a.footerBackground || "var(--dt-bg)" }),
    ...((a.pagination || a.search) && {
      "--dt-control-hover": "color-mix(in oklab, var(--dt-text) 8%, transparent)",
    }),
    // The browser draws date icons and open dropdowns itself, and only knows light and dark.
    ...(filters && { "--dt-color-scheme": isDarkColor(a.backgroundColor) ? "dark" : "light" }),
    ...(pinning &&
      a.pinShadow && {
        "--dt-pin-shadow-color": `color-mix(in oklab, ${a.pinShadowColor} ${a.pinShadowOpacity}%, transparent)`,
        // Negative spread keeps the shadow on one side only.
        "--dt-pin-shadow-start": `${shadowOffset}px 0 ${a.pinShadowSize}px -${shadowOffset}px var(--dt-pin-shadow-color)`,
        "--dt-pin-shadow-end": `-${shadowOffset}px 0 ${a.pinShadowSize}px -${shadowOffset}px var(--dt-pin-shadow-color)`,
      }),
    "--dt-radius": `${a.borderRadius}px`,
    "--dt-row-height": `${a.rowHeight}px`,
    "--dt-header-height": `${a.headerHeight}px`,
    ...(a.stickyHeader && { "--dt-max-height": `${a.maxHeight}px` }),
  };
}

export const getAppearanceStyle = (
  appearance: TableAppearance,
  options?: Parameters<typeof getAppearanceVars>[1],
) => getAppearanceVars(appearance, options) as CSSProperties;

/* -------------------------------------------------------------------------- */
/* Class names                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Borders live on cells (not rows) because the table uses `border-separate` —
 * the only way borders stay visible on a sticky header.
 * Rows always get an opaque background so pinned (sticky) cells can inherit it.
 */
const variantClasses: Record<TableVariant, { head: string; row: string; cell: string }> = {
  plain: { head: "", row: "bg-(--dt-bg)", cell: "border-b" },
  striped: { head: "", row: "odd:bg-(--dt-stripe-odd) even:bg-(--dt-stripe-even)", cell: "" },
  bordered: {
    head: "border-r last:border-r-0",
    row: "bg-(--dt-bg)",
    cell: "border-b border-r last:border-r-0",
  },
};

const pageButtonShapes: Record<PaginationButtonShape, string> = {
  square: "rounded-none",
  rounded: "rounded-md",
  pill: "rounded-full",
};

// The active page is marked with aria-current="page".
const pageButtonStyles: Record<PaginationButtonStyle, string> = {
  outline:
    "border border-(--dt-border) bg-(--dt-bg) hover:bg-(--dt-control-hover) aria-[current=page]:border-(--dt-primary) aria-[current=page]:bg-(--dt-primary) aria-[current=page]:text-(--dt-primary-foreground)",
  solid:
    "hover:bg-(--dt-control-hover) aria-[current=page]:bg-(--dt-primary) aria-[current=page]:text-(--dt-primary-foreground)",
  soft: "hover:bg-(--dt-control-hover) aria-[current=page]:bg-(--dt-primary-soft) aria-[current=page]:text-(--dt-primary)",
};

const totalStyles: Record<TotalStyle, { text: string; value: string }> = {
  muted: { text: "text-sm text-(--dt-text-muted)", value: "" },
  emphasis: { text: "text-sm text-(--dt-text-muted)", value: "font-semibold text-(--dt-text)" },
  badge: {
    text: "rounded-full bg-(--dt-primary-soft) px-2.5 py-1 text-xs font-medium text-(--dt-primary)",
    value: "",
  },
};

/** 16px on phones: iOS zooms the page in on anything smaller. */
const filterField =
  "h-9 rounded-md border border-(--dt-border) bg-(--dt-bg) text-base text-(--dt-text) [color-scheme:var(--dt-color-scheme)] outline-none placeholder:text-(--dt-text-muted) focus-visible:border-(--dt-primary) focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40 sm:text-sm";

const join = (...classes: (string | false)[]) => classes.filter(Boolean).join(" ");

/**
 * Resolved class names for every slot of the table.
 *
 * Shared by <DataTable /> (live preview) and the code exporter, so the
 * exported component always looks exactly like the preview.
 */
export function getTableClasses(a: TableAppearance) {
  const v = variantClasses[a.variant];

  return {
    wrapper: join(
      "w-full overflow-hidden rounded-(--dt-radius) border border-(--dt-border) bg-(--dt-bg) text-(--dt-text)",
      // shadcn's <Table> wraps <table> in a scroll container — cap its height so the header can stick.
      a.stickyHeader &&
        "[&_[data-slot=table-container]]:max-h-(--dt-max-height) [&_[data-slot=table-container]]:overflow-y-auto",
    ),
    table: "border-separate border-spacing-0",
    header: "[&_tr]:border-0",
    headerRow: "border-0 hover:bg-transparent",
    head: join(
      "h-(--dt-header-height) border-b border-(--dt-border) border-b-(--dt-header-border) bg-(--dt-header-bg) px-4 text-xs font-semibold tracking-wide text-(--dt-header-text) uppercase",
      v.head,
      a.stickyHeader && "sticky top-0 z-10",
    ),
    row: join(
      "h-(--dt-row-height) border-0",
      v.row,
      a.hoverColor
        ? "hover:bg-(--dt-row-hover)"
        : // No hover fill: override shadcn's default hover with the row's own color.
          a.variant === "striped"
          ? "odd:hover:bg-(--dt-stripe-odd) even:hover:bg-(--dt-stripe-even)"
          : "hover:bg-(--dt-bg)",
      // Accent bar: an inset shadow on the first cell, so no extra markup is needed.
      // (inset-shadow, not shadow, so it stacks with a pinned column's shadow.)
      a.hoverStyle === "bar" &&
        "hover:[&>td:first-child]:inset-shadow-[var(--dt-hover-bar-width)_0_0_0_var(--dt-hover-bar)]",
    ),
    cell: join("border-(--dt-border) px-4 py-2", v.cell),
    lastRowCell: "border-b-0",
    // Pinned columns: sticky with a fixed width (offsets come from getPinLayout).
    pinnedHead: "sticky z-20 overflow-hidden text-ellipsis",
    pinnedCell: "sticky z-[1] overflow-hidden bg-inherit text-ellipsis",
    pinnedStartEdge: join(
      a.pinDivider && "border-r",
      a.pinShadow && "shadow-(--dt-pin-shadow-start)",
    ),
    pinnedEndEdge: join(a.pinDivider && "border-l", a.pinShadow && "shadow-(--dt-pin-shadow-end)"),
    sortButton:
      "-mx-1 inline-flex items-center gap-1.5 rounded px-1 py-0.5 uppercase outline-none hover:text-(--dt-text) focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40",

    // Relative, so the text for screen readers stays inside the table's frame.
    search: "relative border-b border-(--dt-border) px-4 py-3",
    searchBox: join("relative w-full", a.searchWidth === "compact" && "sm:max-w-xs"),
    searchIcon:
      "pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-(--dt-text-muted)",
    // 16px on phones: iOS zooms the page in on anything smaller.
    searchInput:
      "h-9 w-full rounded-md border border-(--dt-border) bg-transparent px-9 text-base text-(--dt-text) outline-none placeholder:text-(--dt-text-muted) focus-visible:border-(--dt-primary) focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40 sm:text-sm [&::-webkit-search-cancel-button]:hidden",
    searchClear:
      "absolute end-1.5 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded text-(--dt-text-muted) outline-none hover:bg-(--dt-control-hover) hover:text-(--dt-text) focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40",

    // Filters: one bar above the header, shared with the search box.
    filterBar:
      "relative flex flex-wrap items-end gap-x-4 gap-y-3 border-b border-(--dt-border) px-4 py-3",
    searchInBar: join("relative w-full", a.searchWidth === "compact" && "sm:w-xs"),
    filters: "flex min-w-0 flex-wrap items-end gap-x-4 gap-y-3",
    filter: "flex min-w-0 flex-col gap-1",
    filterLabel: "max-w-56 truncate text-xs font-medium text-(--dt-text-muted)",
    filterSelect: `${filterField} w-full max-w-56 min-w-32 cursor-pointer appearance-none truncate ps-3 pe-8`,
    filterCaret:
      "pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-(--dt-text-muted)",
    filterRange: "flex items-center gap-1.5 text-(--dt-text-muted)",
    filterNumber: `${filterField} w-24 px-3 tabular-nums`,
    filterDate: `${filterField} w-37 min-w-0 px-2 tabular-nums`,
    filterClear:
      "h-9 rounded px-1 text-sm font-medium text-(--dt-text) underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40",

    footer:
      "flex flex-wrap items-center justify-between gap-3 border-t border-(--dt-border) bg-(--dt-footer-bg) px-4 py-3",
    total: totalStyles[a.totalStyle].text,
    totalValue: totalStyles[a.totalStyle].value,
    pagination: "ml-auto flex items-center gap-1",
    pageButton: join(
      "inline-flex h-8 min-w-8 items-center justify-center px-2 text-sm font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40 disabled:pointer-events-none disabled:opacity-40",
      pageButtonShapes[a.paginationButtonShape],
      pageButtonStyles[a.paginationButtonStyle],
    ),
    pageEllipsis:
      "inline-flex h-8 min-w-6 items-center justify-center text-sm text-(--dt-text-muted)",
  };
}

export type TableClasses = ReturnType<typeof getTableClasses>;
