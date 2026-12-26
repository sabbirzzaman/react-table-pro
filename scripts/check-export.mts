/**
 * Generates the exported files for every sample dataset × a set of appearance
 * presets (TSX + JSX) into src/__export_check__/, so `pnpm check:export` can
 * type-check and lint them. Add a preset here when you add an option that
 * changes the generated code.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

import { type TableAppearance, defaultAppearance } from "@/components/data-table/appearance";
import { generateFiles } from "@/features/code-export/generate-files";
import { SAMPLE_DATASETS, SAMPLE_DATASET_IDS } from "@/features/playground/data/samples";
import { createColumnsFromRows } from "@/features/playground/lib/columns";
import type { DataSource } from "@/features/playground/types";

const OUT_DIR = "src/__export_check__";

const PRESETS: Record<string, Partial<TableAppearance>> = {
  default: {},
  "striped-bar-no-total": {
    variant: "striped",
    hoverStyle: "bar",
    hoverColor: "",
    showTotal: false,
    paginationButtonStyle: "solid",
    paginationButtonShape: "pill",
  },
  "bordered-sticky-pages": {
    variant: "bordered",
    stickyHeader: true,
    headerBorderColor: "#94a3b8",
    totalFormat: "pages",
    totalStyle: "badge",
    paginationButtonStyle: "soft",
    paginationButtonShape: "square",
  },
  "total-only": { pagination: false, totalFormat: "total", footerBackground: "#f8fafc" },
  "total-only-pages": { pagination: false, totalFormat: "pages" },
  "total-only-range": { pagination: false, totalFormat: "range", totalStyle: "muted" },
  "no-footer": { pagination: false, showTotal: false },
  search: { search: true, searchPlaceholder: 'Find "it" {here}' },
  "search-full-sticky": { search: true, searchWidth: "full", stickyHeader: true },
  "search-no-pages": { search: true, searchPlaceholder: "", pagination: false },
  "search-no-footer": { search: true, pagination: false, showTotal: false },
};

rmSync(OUT_DIR, { recursive: true, force: true });

for (const [index, datasetId] of SAMPLE_DATASET_IDS.entries()) {
  const rows = SAMPLE_DATASETS[datasetId].rows;
  const columns = createColumnsFromRows(rows);
  // Exercise typography options on a couple of columns.
  Object.assign(columns[0], { fontFamily: "dm-sans", fontWeight: 600, textColor: "#7c3aed" });
  Object.assign(columns[1], { fontSize: 16, align: "center", sortable: false });
  // Pin a column on each side in some datasets, none in others.
  if (index !== 1) {
    Object.assign(columns[0], { pin: "start", width: 140 });
    Object.assign(columns[columns.length - 1], { pin: "end" });
  }

  // Alternate between inline data and an API source.
  const source: DataSource =
    index % 2
      ? { type: "api", url: "https://example.com/api", dataPath: "data.items" }
      : { type: "sample", datasetId };

  for (const [presetName, preset] of Object.entries(PRESETS)) {
    const appearance = { ...defaultAppearance, ...preset };

    for (const language of ["tsx", "jsx"] as const) {
      const dir = `${OUT_DIR}/${datasetId}-${presetName}-${language}`;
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
}

await writeDottedKeys();
await writePagedApi();
await writeControlledPage();
await writeUrlState();
await writeTypeTests();
await writeDocsExample();

console.log(`Generated export fixtures in ${OUT_DIR}`);

/** Keys that contain dots themselves, next to real nesting, from pasted JSON and from an API. */
async function writeDottedKeys() {
  const rows = [
    { id: 1, "user.name": "Ada", user: { role: "Admin" }, meta: { "last.seen": "Monday" } },
    { id: 2, "user.name": "Alan", user: { role: "Editor" }, meta: null, "is.active": true },
  ];
  const columns = createColumnsFromRows(rows);
  columns.push({ ...columns[1], id: "again" }); // the same key twice

  const sources: Record<string, DataSource> = {
    json: { type: "json", dataPath: "" },
    api: {
      type: "api",
      url: "https://example.com/api",
      dataPath: "result.data.items",
      dataKeys: ["result", "data.items"],
    },
  };

  for (const [name, source] of Object.entries(sources)) {
    for (const language of ["tsx", "jsx"] as const) {
      const dir = `${OUT_DIR}/dotted-keys-${name}-${language}`;
      mkdirSync(dir, { recursive: true });
      const input = { appearance: defaultAppearance, columns, rows, source };
      for (const file of await generateFiles(input, language)) {
        writeFileSync(
          `${dir}/${file.name}`,
          file.code.replace('"@/components/data-table"', '"./data-table"'),
        );
      }
    }
  }
}

/** An API that sends one page at a time, with the total in the response and in a header. */
async function writePagedApi() {
  const rows = SAMPLE_DATASETS.users.rows;
  const columns = createColumnsFromRows(rows);
  const api = { type: "api", url: "https://example.com/api", dataPath: "items" } as const;

  const sources: Record<string, DataSource> = {
    path: { ...api, paging: { totalPath: "meta.total" } },
    "dotted-path": {
      ...api,
      totals: [["meta", "rows.total"]],
      paging: { totalPath: "meta.rows.total" },
    },
    header: { ...api, dataPath: "", paging: { totalPath: "" } },
  };

  const variants: Record<string, Partial<TableAppearance>> = {
    "": {},
    "-pages-off": { pagination: false },
    "-search": { search: true },
  };

  for (const [name, source] of Object.entries(sources)) {
    for (const [variant, options] of Object.entries(variants)) {
      for (const language of ["tsx", "jsx"] as const) {
        const dir = `${OUT_DIR}/paged-api-${name}${variant}-${language}`;
        mkdirSync(dir, { recursive: true });
        const appearance = { ...defaultAppearance, ...options };
        for (const file of await generateFiles({ appearance, columns, rows, source }, language)) {
          writeFileSync(
            `${dir}/${file.name}`,
            file.code.replace('"@/components/data-table"', '"./data-table"'),
          );
        }
      }
    }
  }
}

/** The view in the link: every set of features, with rows in the browser and page by page. */
async function writeUrlState() {
  const { rows } = SAMPLE_DATASETS.users;
  const columns = createColumnsFromRows(rows);
  const api = { type: "api", url: "https://example.com/api", dataPath: "items" } as const;

  const sources: Record<string, DataSource> = {
    sample: { type: "sample", datasetId: "users" },
    api,
    paged: { ...api, paging: { totalPath: "total" } },
  };
  const variants: Record<string, Partial<TableAppearance>> = {
    "": {},
    "-search": { search: true },
    "-no-pages": { pagination: false },
    "-search-no-pages": { search: true, pagination: false },
  };

  for (const [name, source] of Object.entries(sources)) {
    for (const [variant, options] of Object.entries(variants)) {
      for (const language of ["tsx", "jsx"] as const) {
        const dir = `${OUT_DIR}/url-state-${name}${variant}-${language}`;
        mkdirSync(dir, { recursive: true });
        const appearance = { ...defaultAppearance, ...options };
        const input = { appearance, columns, rows, source, urlState: true };
        for (const file of await generateFiles(input, language)) {
          writeFileSync(
            `${dir}/${file.name}`,
            file.code
              .replace('"@/components/data-table"', '"./data-table"')
              .replace('"@/hooks/use-table-url-state"', '"./use-table-url-state"'),
          );
        }
      }
    }
  }
}

/**
 * Types that have to stay exactly as strict as they are. The tests are added to a generated
 * example, because its `Row`, `ApiResponse` and `col` aren't exported.
 */
async function writeTypeTests() {
  // What tells the types apart comes late, so reading only the first rows would miss it.
  const rows: Record<string, unknown>[] = Array.from({ length: 200 }, (_, index) => ({
    id: index + 1,
    amount: index === 120 ? "n/a" : index,
    note: null,
    address: index === 150 ? null : { city: "Oslo", zip: null },
    tags: index === 160 ? ["vip", 7] : [],
    prices: { [`day-${index}`]: index, [`week-${index}`]: null },
    ...(index === 170 && { late: true }),
  }));

  const tests = readFileSync("scripts/doc-examples/type-tests.tsx", "utf8");
  const api = { type: "api", url: "https://example.com/api" } as const;
  const sources: Record<string, DataSource> = {
    nested: {
      ...api,
      dataPath: "result.data.items",
      dataKeys: ["result", "data.items"],
      paging: { totalPath: "result.total" },
    },
    // The rows and the total can even share a key.
    list: { ...api, dataPath: "", paging: { totalPath: "total" } },
  };

  for (const [name, source] of Object.entries(sources)) {
    const dir = `${OUT_DIR}/types-${name}`;
    mkdirSync(dir, { recursive: true });
    const input = {
      appearance: defaultAppearance,
      columns: createColumnsFromRows(rows.slice(0, 1)),
      rows,
      source,
    };
    const [table, example] = await generateFiles(input, "tsx");
    const code = example.code.replace('"@/components/data-table"', '"./data-table"');
    writeFileSync(`${dir}/${table.name}`, table.code);
    writeFileSync(
      `${dir}/${example.name}`,
      name === "nested" ? code + tests.slice(tests.indexOf("/* Tests */")) : code,
    );
  }
}

/** Every way to control the page, and the mistakes TypeScript should catch. */
async function writeControlledPage() {
  const { rows } = SAMPLE_DATASETS.users;
  const input = {
    columns: createColumnsFromRows(rows),
    rows,
    source: { type: "sample", datasetId: "users" } as const,
  };

  for (const search of [false, true]) {
    const dir = `${OUT_DIR}/controlled-page${search ? "-search" : ""}`;
    mkdirSync(dir, { recursive: true });
    const appearance = { ...defaultAppearance, search };
    const [dataTable] = await generateFiles({ appearance, ...input }, "tsx");
    writeFileSync(`${dir}/data-table.tsx`, dataTable.code);
    const example = readFileSync("scripts/doc-examples/controlled-page.tsx", "utf8");
    writeFileSync(
      `${dir}/controlled-page.tsx`,
      example.replace('"@/components/data-table"', '"./data-table"'),
    );
  }
}

/**
 * The docs' migration example, extracted from page.mdx and checked against an export
 * with pagination + pinning — so the docs can't drift from the real component API.
 */
async function writeDocsExample() {
  const dir = `${OUT_DIR}/docs-migration-example`;
  mkdirSync(dir, { recursive: true });

  const rows = SAMPLE_DATASETS.orders.rows;
  const columns = createColumnsFromRows(rows);
  columns[0].pin = "start";
  const [dataTable] = await generateFiles(
    {
      appearance: defaultAppearance,
      columns,
      rows,
      source: { type: "sample", datasetId: "orders" },
    },
    "tsx",
  );
  writeFileSync(`${dir}/data-table.tsx`, dataTable.code);

  const mdx = readFileSync("src/app/docs/page.mdx", "utf8");
  const example = [...mdx.matchAll(/```tsx\n([\s\S]*?)```/g)]
    .map((match) => match[1])
    .find((code) => code.includes("export default function Patients"));
  if (!example) throw new Error("Migration example not found in src/app/docs/page.mdx");

  // App-specific imports → stubs; the DataTable import → the generated file.
  const STUB_IMPORTS: Record<string, string> = {
    'import Tabbar from "@/components/common/tabbar";': 'import { Tabbar } from "./stubs";',
    'import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";':
      'import { Avatar, AvatarFallback, AvatarImage } from "./stubs";',
    'import { Badge } from "@/components/ui/badge";': 'import { Badge } from "./stubs";',
    'import usePatientList from "@/data/patients/usePatientList";':
      'import { usePatientList } from "./stubs";',
    'import { imageURL } from "@/lib/utils";': 'import { imageURL } from "./stubs";',
    'import getAvatarFallback from "@/utils/getAvatarFallback";':
      'import { getAvatarFallback } from "./stubs";',
    'import AddNewPatient from "./_components/add-new-patient";':
      'import { AddNewPatient } from "./stubs";',
    'import PatientTableMenu from "./_components/patient-table-menu";':
      'import { PatientTableMenu } from "./stubs";',
    '"@/components/data-table"': '"./data-table"',
  };
  let code = example;
  for (const [from, to] of Object.entries(STUB_IMPORTS)) {
    if (!code.includes(from)) throw new Error(`Docs example no longer contains: ${from}`);
    code = code.replace(from, to);
  }

  writeFileSync(`${dir}/patients-page.tsx`, code);
  copyFileSync("scripts/doc-examples/stubs.tsx", `${dir}/stubs.tsx`);
}
