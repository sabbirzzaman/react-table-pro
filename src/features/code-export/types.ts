import type { TableAppearance } from "@/components/data-table";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

export type ExportLanguage = "tsx" | "jsx";

export type ExportInput = {
  appearance: TableAppearance;
  columns: ColumnConfig[];
  rows: Row[];
  source: DataSource;
  /** Keep the page, sorting, search and filters in the link. Adds a file with a hook. */
  urlState?: boolean;
  /** Put the row type and the columns in a file of their own, for more than one table. */
  columnsFile?: boolean;
};

/** Code for a worker to format or color. */
export type CodeInput = { code: string; language: ExportLanguage };

export type ExportFile = {
  id: "table" | "urlState" | "columns" | "example";
  name: string;
  code: string;
};
