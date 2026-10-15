import type { CSSProperties } from "react";

/**
 * Visual configuration for <DataTable />.
 *
 * Every value here is turned into a CSS variable (see `getAppearanceVars`)
 * so the table restyles instantly without regenerating Tailwind classes.
 */
export type TableVariant = "plain" | "striped" | "bordered";

export type TableAppearance = {
  /** Accent color — sort icons, row hover, header tint, loaders. */
  primaryColor: string;
  variant: TableVariant;
  /** Keeps the header visible while the body scrolls (uses `maxHeight`). */
  stickyHeader: boolean;
  /** Max height of the scroll area when `stickyHeader` is on (px). */
  maxHeight: number;
  borderColor: string;
  /** Outer corner radius (px). */
  borderRadius: number;
  /** Body row height (px). */
  rowHeight: number;
  /** Header row height (px). */
  headerHeight: number;
};

export const defaultAppearance: TableAppearance = {
  primaryColor: "#2563eb",
  variant: "plain",
  stickyHeader: false,
  maxHeight: 420,
  borderColor: "#e5e7eb",
  borderRadius: 12,
  rowHeight: 52,
  headerHeight: 44,
};

/** Tint of the primary color mixed into the page background. */
const tint = (percent: number) =>
  `color-mix(in oklab, var(--dt-primary) ${percent}%, var(--background))`;

export function getAppearanceVars(appearance: TableAppearance): Record<string, string> {
  return {
    "--dt-primary": appearance.primaryColor,
    "--dt-primary-soft": tint(12),
    "--dt-header-bg": tint(4),
    "--dt-stripe": tint(3),
    "--dt-row-hover": tint(6),
    "--dt-border": appearance.borderColor,
    "--dt-radius": `${appearance.borderRadius}px`,
    "--dt-row-height": `${appearance.rowHeight}px`,
    "--dt-header-height": `${appearance.headerHeight}px`,
    ...(appearance.stickyHeader && { "--dt-max-height": `${appearance.maxHeight}px` }),
  };
}

export const getAppearanceStyle = (appearance: TableAppearance) =>
  getAppearanceVars(appearance) as CSSProperties;

/**
 * Class names per variant. Borders live on cells (not rows) because the table
 * uses `border-separate` — the only way borders stay visible on a sticky header.
 */
const variantClasses: Record<TableVariant, { head: string; row: string; cell: string }> = {
  plain: { head: "", row: "", cell: "border-b" },
  striped: { head: "", row: "even:bg-(--dt-stripe)", cell: "" },
  bordered: {
    head: "border-r last:border-r-0",
    row: "",
    cell: "border-b border-r last:border-r-0",
  },
};

const join = (...classes: (string | false)[]) => classes.filter(Boolean).join(" ");

/**
 * Resolved class names for every slot of the table.
 *
 * Shared by <DataTable /> (live preview) and the code exporter, so the
 * exported component always looks exactly like the preview.
 */
export function getTableClasses({ variant, stickyHeader }: TableAppearance) {
  const v = variantClasses[variant];

  return {
    wrapper: join(
      "w-full overflow-hidden rounded-(--dt-radius) border border-(--dt-border) bg-background",
      // shadcn's <Table> wraps <table> in a scroll container — cap its height so the header can stick.
      stickyHeader &&
        "[&_[data-slot=table-container]]:max-h-(--dt-max-height) [&_[data-slot=table-container]]:overflow-y-auto",
    ),
    table: "border-separate border-spacing-0",
    header: "[&_tr]:border-0",
    headerRow: "border-0 hover:bg-transparent",
    head: join(
      "h-(--dt-header-height) border-b border-(--dt-border) bg-(--dt-header-bg) px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase",
      v.head,
      stickyHeader && "sticky top-0 z-10",
    ),
    row: join("h-(--dt-row-height) border-0 hover:bg-(--dt-row-hover)", v.row),
    cell: join("border-(--dt-border) px-4 py-2", v.cell),
    lastRowCell: "border-b-0",
    sortButton:
      "-mx-1 inline-flex items-center gap-1.5 rounded px-1 py-0.5 uppercase outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40",
  };
}

export type TableClasses = ReturnType<typeof getTableClasses>;
