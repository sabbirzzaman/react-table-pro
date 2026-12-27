/**
 * Generates the exported files for every sample dataset × a set of appearance
 * presets (TSX + JSX) into src/__export_check__/, so `pnpm check:export` can
 * type-check and lint them. Add a preset here when you add an option that
 * changes the generated code.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

import { type TableAppearance, defaultAppearance } from "@/components/data-table/appearance";
import { formatCode } from "@/features/code-export/format-code";
import { generateFiles } from "@/features/code-export/generate-files";
import { FORMAT_SOURCES } from "@/features/code-export/templates/cell-formats-template";
import { SAMPLE_DATASETS, SAMPLE_DATASET_IDS } from "@/features/playground/data/samples";
import { createColumnsFromRows } from "@/features/playground/lib/columns";
import type { ColumnConfig, DataSource } from "@/features/playground/types";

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
await writeFilters();
await writeFormats();
await writeColumnsFile();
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

/** Column filters: every set of features, with rows in the browser and page by page. */
async function writeFilters() {
  const { rows } = SAMPLE_DATASETS.users;
  const api = { type: "api", url: "https://example.com/api", dataPath: "items" } as const;
  const sources: Record<string, DataSource> = {
    sample: { type: "sample", datasetId: "users" },
    paged: { ...api, paging: { totalPath: "total" } },
  };
  const variants: Record<string, Partial<TableAppearance>> = {
    "": {},
    "-search": { search: true },
    "-no-pages": { pagination: false },
    "-search-no-pages": { search: true, pagination: false, backgroundColor: "#0f172a" },
  };
  const kinds: Record<string, Partial<Record<string, ColumnConfig["filter"]>>> = {
    all: { id: "number", role: "choice", "address.city": "choice", joinedAt: "date" },
    // Nothing to type in, so the example has no delay.
    choice: { active: "choice" },
  };

  for (const [name, source] of Object.entries(sources)) {
    for (const [variant, options] of Object.entries(variants)) {
      for (const [kind, filters] of Object.entries(kinds)) {
        const columns = createColumnsFromRows(rows).map((column) => ({
          ...column,
          filter: filters[column.accessorKey] ?? ("none" as const),
        }));
        if (kind === "all") columns[1].pin = "start";

        for (const language of ["tsx", "jsx"] as const) {
          const dir = `${OUT_DIR}/filters-${name}-${kind}${variant}-${language}`;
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

  // With the view in the link.
  const columns = createColumnsFromRows(rows).map((column) => ({
    ...column,
    filter: kinds.all[column.accessorKey] ?? ("none" as const),
  }));
  for (const [name, source] of Object.entries({ ...sources, api })) {
    for (const [variant, options] of Object.entries(variants)) {
      for (const language of ["tsx", "jsx"] as const) {
        const dir = `${OUT_DIR}/filters-url-state-${name}${variant}-${language}`;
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

  // The props by hand, and the mistakes TypeScript should catch.
  const example = readFileSync("scripts/doc-examples/controlled-filters.tsx", "utf8");
  writeFileSync(
    `${OUT_DIR}/filters-paged-all-tsx/controlled-filters.tsx`,
    example.replace('"@/components/data-table"', '"./data-table"'),
  );
}

/** The columns in their own file, with everything that ends up in it or next to it. */
async function writeColumnsFile() {
  const { rows } = SAMPLE_DATASETS.users;
  const plain = createColumnsFromRows(rows);
  const settings: Record<string, Partial<ColumnConfig>> = {
    id: { filter: "number", format: "number" },
    name: { pin: "start", fontFamily: "dm-sans" },
    email: { format: "link" },
    role: { filter: "choice", format: "badge", badgeColors: { Admin: "#7c3aed" } },
    active: { format: "boolean" },
    joinedAt: { filter: "date", format: "date" },
  };
  const all = plain.map((column) => ({ ...column, ...settings[column.accessorKey] }));

  const api = { type: "api", url: "https://example.com/api", dataPath: "items" } as const;
  const sources: Record<string, DataSource> = {
    sample: { type: "sample", datasetId: "users" },
    api,
    paged: { ...api, paging: { totalPath: "total" } },
  };

  for (const [name, source] of Object.entries(sources)) {
    for (const [kind, columns] of Object.entries({ plain, all })) {
      for (const urlState of [false, true]) {
        for (const language of ["tsx", "jsx"] as const) {
          const dir = `${OUT_DIR}/columns-file-${name}-${kind}${urlState ? "-url-state" : ""}-${language}`;
          mkdirSync(dir, { recursive: true });
          const appearance = { ...defaultAppearance, search: kind === "all" };
          const input = { appearance, columns, rows, source, urlState, columnsFile: true };
          for (const file of await generateFiles(input, language)) {
            writeFileSync(`${dir}/${file.name}`, importSiblings(file.code));
          }
        }
      }
    }
  }

  const example = readFileSync("scripts/doc-examples/shared-columns.tsx", "utf8");
  writeFileSync(
    `${OUT_DIR}/columns-file-sample-all-tsx/shared-columns.tsx`,
    importSiblings(example),
  );
}

/** The files import each other from a project's folders; point that at the generated ones. */
function importSiblings(code: string) {
  const imports = /"@\/(?:components|hooks)\/(data-table|columns|use-table-url-state)"/g;
  return code.replace(imports, (_, name) => `"./${name}"`);
}

/** One part of the type tests, from one heading to the next. */
function getTests(start: string, end?: string) {
  const tests = readFileSync("scripts/doc-examples/type-tests.tsx", "utf8");
  const from = tests.indexOf(start);
  return `${tests.slice(from, end ? tests.indexOf(end) : undefined).trimEnd()}\n`;
}

/** Cell formats: each on its own and all together, with values that are missing or don't fit. */
async function writeFormats() {
  // The export has copies of what the preview uses.
  const preview = readFileSync("src/features/playground/lib/cell-formats.tsx", "utf8");
  for (const [format, source] of Object.entries(FORMAT_SOURCES)) {
    const copy = (await formatCode(source, "tsx")).trim();
    if (!preview.replaceAll("export function", "function").includes(copy)) {
      throw new Error(`The "${format}" format differs in cell-formats.tsx and its template`);
    }
  }

  const rows = [
    {
      id: 1,
      amount: 1188,
      day: "2026-10-14",
      tags: ["vip", "new"],
      site: "https://a.co",
      ok: true,
    },
    { id: 2, amount: "n/a", day: null, tags: [], site: "ada@acme.io", ok: "no" },
    { id: 3, amount: null, day: 1760000000000, tags: null, site: { url: "x" }, ok: null },
    { id: 4, amount: "39.5", day: "soon", tags: "vip", ok: 0, "is.paid": true },
  ];
  const [, amount, day, tags, site, ok, dotted] = createColumnsFromRows(rows);
  const money = { ...amount, format: "currency" } as const;
  const date = { ...day, format: "date" } as const;
  const badge = { ...tags, format: "badge" } as const;

  const sets: Record<string, ColumnConfig[]> = {
    number: [{ ...amount, format: "number" }],
    currency: [money, { ...money, currency: "EUR", decimals: 0 }, { ...money, decimals: 0 }],
    date: [date],
    "date-styles": [date, { ...date, dateStyle: "long" }, { ...date, dateStyle: "time" }],
    badge: [badge],
    link: [{ ...site, format: "link" }],
    boolean: [{ ...ok, format: "boolean" }],
    all: [
      { ...amount, format: "number", decimals: 1 },
      { ...money, filter: "number" },
      { ...date, dateStyle: "time", filter: "date" },
      { ...badge, badgeColors: { vip: "#9333ea", 'the "new"': "#16a34a" }, filter: "choice" },
      { ...site, format: "link", pin: "start" },
      { ...ok, format: "boolean" },
      { ...dotted, format: "boolean" },
    ],
  };
  const api = { type: "api", url: "https://example.com/api", dataPath: "items" } as const;
  const sources: Record<string, DataSource> = {
    json: { type: "json", dataPath: "" },
    api,
    paged: { ...api, paging: { totalPath: "total" } },
  };

  for (const [set, columns] of Object.entries(sets)) {
    for (const [name, source] of Object.entries(sources)) {
      if (name !== "json" && set !== "all") continue;

      for (const language of ["tsx", "jsx"] as const) {
        const dir = `${OUT_DIR}/formats-${name}-${set}-${language}`;
        mkdirSync(dir, { recursive: true });
        const input = { appearance: defaultAppearance, columns, rows, source };
        for (const file of await generateFiles(input, language)) {
          const code = file.code.replace('"@/components/data-table"', '"./data-table"');
          // The functions take a value of any type, and nothing else by mistake.
          const hasTests = file.id === "example" && dir.endsWith("formats-json-all-tsx");
          writeFileSync(
            `${dir}/${file.name}`,
            hasTests ? code + getTests("/* Format tests */") : code,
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
      name === "nested" ? code + getTests("/* Tests */", "/* Format tests */") : code,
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
