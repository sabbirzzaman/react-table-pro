import { formatCode } from "./format-code";
import { renderDataTable } from "./templates/data-table-template";
import { renderExampleTable } from "./templates/example-table-template";
import type { ExportFile, ExportInput, ExportLanguage } from "./types";

/** Builds the exported files for the current builder state: the table, then the example. */
export async function generateFiles(
  input: ExportInput,
  language: ExportLanguage,
): Promise<ExportFile[]> {
  const files = [
    {
      name: `data-table.${language}`,
      source: renderDataTable(input.appearance, {
        pinning: input.columns.some((column) => column.pin !== "none"),
      }),
    },
    {
      name: `example-table.${language}`,
      source: renderExampleTable(input),
    },
  ];

  return Promise.all(
    files.map(async ({ source, ...file }) => ({
      ...file,
      code: await formatCode(source, language),
    })),
  );
}
