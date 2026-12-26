import { formatCode } from "./format-code";
import { renderDataTable } from "./templates/data-table-template";
import { renderExampleTable } from "./templates/example-table-template";
import { renderUrlState } from "./templates/url-state-template";
import type { ExportFile, ExportInput, ExportLanguage } from "./types";

/**
 * Builds the exported files for the current builder state: the table, the hook for the link
 * (if it's on), then the example.
 * In the browser, pass `formatInWorker` as `format` to keep the page responsive.
 */
export async function generateFiles(
  input: ExportInput,
  language: ExportLanguage,
  format: typeof formatCode = formatCode,
): Promise<ExportFile[]> {
  const files: (Omit<ExportFile, "code"> & { source: string })[] = [
    {
      id: "table",
      name: `data-table.${language}`,
      source: renderDataTable(input.appearance, {
        pinning: input.columns.some((column) => column.pin !== "none"),
      }),
    },
    ...(input.urlState
      ? [
          {
            id: "urlState" as const,
            name: `use-table-url-state.${language === "tsx" ? "ts" : "js"}`,
            source: renderUrlState(input.appearance),
          },
        ]
      : []),
    {
      id: "example",
      name: `example-table.${language}`,
      source: renderExampleTable(input),
    },
  ];

  return Promise.all(
    files.map(async ({ source, ...file }) => ({
      ...file,
      code: await format(source, language),
    })),
  );
}
