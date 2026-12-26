import type { TableAppearance } from "@/components/data-table";
import type { DataSource } from "@/features/playground/types";

type ApiSource = Extract<DataSource, { type: "api" }>;
export type PagedSource = ApiSource & { paging: NonNullable<ApiSource["paging"]> };

/** Whether the example asks the API page by page. Without page buttons it can't. */
export const hasPagedExample = (
  appearance: Pick<TableAppearance, "pagination">,
  source: DataSource,
): source is PagedSource => appearance.pagination && source.type === "api" && !!source.paging;
