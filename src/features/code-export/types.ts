import type { TableAppearance } from "@/components/data-table";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

export type ExportLanguage = "tsx" | "jsx";

export type ExportInput = {
  appearance: TableAppearance;
  columns: ColumnConfig[];
  rows: Row[];
  source: DataSource;
  /** Keep the page, sorting and search in the link. Adds a file with a hook. */
  urlState?: boolean;
};

/** Code for a worker to format or color. */
export type CodeInput = { code: string; language: ExportLanguage };

export type ExportFile = {
  id: "table" | "urlState" | "example";
  name: string;
  code: string;
};
