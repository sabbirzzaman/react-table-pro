import { formatCode } from "./format-code";
import { renderDataTable } from "./templates/data-table-template";
import { renderExampleTable } from "./templates/example-table-template";
import type { ExportFile, ExportInput, ExportLanguage } from "./types";

/** Builds every exported file for the current builder state. */
export async function generateFiles(
  input: ExportInput,
  language: ExportLanguage,
): Promise<ExportFile[]> {
  const files = [
    {
      name: `data-table.${language}`,
      description: "Reusable component with your theme. Save as components/data-table.",
      source: renderDataTable(input.appearance, {
        pinning: input.columns.some((column) => column.pin !== "none"),
      }),
    },
    {
      name: `example-table.${language}`,
      description: "Your columns and data wired to <DataTable />.",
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
