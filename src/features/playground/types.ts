import type { ColumnFilterKind } from "@/components/data-table";

/** A row of user data — any JSON object. */
export type Row = Record<string, unknown>;

export type ColumnAlign = "left" | "center" | "right";

export type FontId =
  | "default"
  | "sans"
  | "serif"
  | "mono"
  | "inter"
  | "roboto"
  | "poppins"
  | "dm-sans"
  | "lora"
  | "jetbrains-mono";

/** How a column shows its values. Sorting, search and filters use the values themselves. */
export type CellFormat = "text" | "number" | "currency" | "date" | "badge" | "link" | "boolean";

/** One column as configured in the builder. Converted to TanStack defs for preview and export. */
export type ColumnConfig = {
  id: string;
  header: string;
  /** Path into the row, dot-separated for nested values (e.g. `address.city`). */
  accessorKey: string;
  align: ColumnAlign;
  sortable: boolean;
  /** The filter above the header, if any. */
  filter: "none" | ColumnFilterKind;
  format: CellFormat;
  /** For numbers and currencies. `null` leaves it to the value, or to what the currency uses. */
  decimals: number | null;
  /** A code such as "USD". */
  currency: string;
  /** "time" is a short date with the time. */
  dateStyle: "short" | "long" | "time";
  /** Hex colors by value, for badges. */
  badgeColors: Record<string, string>;
  /** Hex color of the badges for all other values. */
  badgeColor: string;
  fontFamily: FontId;
  fontSize: number;
  fontWeight: number;
  /** Hex color, or "" to inherit the table's text color. */
  textColor: string;
  /** Sticks the column to the left ("start") or right ("end") edge while scrolling sideways. */
  pin: "none" | "start" | "end";
  /** Fixed width (px) for a pinned column. */
  width: number;
};

export type SampleDatasetId = "orders" | "users" | "products";

export type DataSource =
  | { type: "sample"; datasetId: SampleDatasetId }
  | {
      type: "api";
      url: string;
      dataPath: string;
      /** The keys in `dataPath`, set when one of them contains a dot itself. */
      dataKeys?: string[];
      /** Numbers in the response that look like the total, best guess first, as keys. */
      totals?: string[][];
      /** Set when the API sends one page at a time. An empty path means the X-Total-Count header. */
      paging?: { totalPath: string };
    }
  | { type: "json"; dataPath: string };

/** Why loading data failed, and what to do about it. */
export type LoadError = {
  message: string;
  fix: string;
  /** Where the rows are, when the given data path was wrong. "" = the response itself. */
  suggestedPath?: string;
};
