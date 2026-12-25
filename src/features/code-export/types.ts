import type { TableAppearance } from "@/components/data-table";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

export type ExportLanguage = "tsx" | "jsx";

export type ExportInput = {
  appearance: TableAppearance;
  columns: ColumnConfig[];
  rows: Row[];
  source: DataSource;
};

/** Code for a worker to format or color. */
export type CodeInput = { code: string; language: ExportLanguage };

export type ExportFile = {
  name: string;
  code: string;
};
