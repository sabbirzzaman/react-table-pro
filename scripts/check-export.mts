/**
 * Generates the exported files for every sample dataset (TSX + JSX, all variants)
 * into src/__export_check__/, so `pnpm check:export` can type-check and lint them.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

import { type TableVariant, defaultAppearance } from "@/components/data-table/appearance";
import { generateFiles } from "@/features/code-export/generate-files";
import { SAMPLE_DATASETS, SAMPLE_DATASET_IDS } from "@/features/playground/data/samples";
import { createColumnsFromRows } from "@/features/playground/lib/columns";
import type { DataSource } from "@/features/playground/types";

const OUT_DIR = "src/__export_check__";
const VARIANTS: TableVariant[] = ["plain", "striped", "bordered"];

rmSync(OUT_DIR, { recursive: true, force: true });

for (const [index, datasetId] of SAMPLE_DATASET_IDS.entries()) {
  const rows = SAMPLE_DATASETS[datasetId].rows;
  const columns = createColumnsFromRows(rows);
  // Exercise typography options on a couple of columns.
  Object.assign(columns[0], { fontFamily: "dm-sans", fontWeight: 600, textColor: "#7c3aed" });
  Object.assign(columns[1], { fontSize: 16, align: "center", sortable: false });

  // Alternate between inline data and an API source.
  const source: DataSource =
    index % 2
      ? { type: "api", url: "https://example.com/api", dataPath: "data.items" }
      : { type: "sample", datasetId };

  const appearance = {
    ...defaultAppearance,
    variant: VARIANTS[index % VARIANTS.length],
    stickyHeader: index % 2 === 0,
  };

  for (const language of ["tsx", "jsx"] as const) {
    const dir = `${OUT_DIR}/${datasetId}-${language}`;
    mkdirSync(dir, { recursive: true });

    const files = await generateFiles({ appearance, columns, rows, source }, language);
    for (const file of files) {
      // The example imports "@/components/data-table"; point it at the generated sibling instead.
      writeFileSync(
        `${dir}/${file.name}`,
        file.code.replace('"@/components/data-table"', '"./data-table"'),
      );
    }
  }
}

console.log(`Generated export fixtures in ${OUT_DIR}`);
