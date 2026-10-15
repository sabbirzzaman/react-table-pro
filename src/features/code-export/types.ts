import type { TableAppearance } from "@/components/data-table";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

export type ExportLanguage = "tsx" | "jsx";

export type ExportInput = {
  appearance: TableAppearance;
  columns: ColumnConfig[];
  rows: Row[];
  source: DataSource;
};

export type ExportFile = {
  name: string;
  description: string;
  code: string;
};
