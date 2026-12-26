import type { TableAppearance } from "@/components/data-table";
import {
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_WEIGHT,
  FONT_WEIGHTS,
  getFontOption,
} from "@/features/playground/config";
import { ALIGN_CLASSES } from "@/features/playground/lib/columns";
import { getByPath, isPlainObject, resolvePath } from "@/features/playground/lib/object-paths";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

import { inferRowType } from "../infer-row-type";
import { type PagedSource, hasPagedExample } from "../paged-example";
import type { ExportInput } from "../types";

type ApiSource = Extract<DataSource, { type: "api" }>;

/** Inline data is capped so the exported file stays readable. */
const INLINE_ROW_LIMIT = 50;

const str = (value: string) => JSON.stringify(value);

/** `json` + ["data", "my items"] → `json.data["my items"]`. */
function renderAccess(root: string, keys: string[], { optional = false } = {}): string {
  return keys.reduce((code, key, index) => {
    const chain = optional && index > 0 ? "?." : "";
    return /^[A-Za-z_$][\w$]*$/.test(key)
      ? `${code}${chain || "."}${key}`
      : `${code}${chain}[${str(key)}]`;
  }, root);
}

/** Tailwind classes for a column's body cells (font, size, weight, color). */
export function getCellClassName(column: ColumnConfig): string {
  return [
    getFontOption(column.fontFamily).className,
    column.fontSize !== DEFAULT_FONT_SIZE && `text-[${column.fontSize}px]`,
    column.fontWeight !== DEFAULT_FONT_WEIGHT &&
      FONT_WEIGHTS.find((weight) => weight.value === column.fontWeight)?.className,
    column.textColor && `text-[${column.textColor}]`,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Written into the export when a column needs it, so cells match the preview.
 *
 * Note: this is a copy of `formatCellValue` — keep them in sync.
 */
const FORMAT_CELL_SOURCE = `/** Turns booleans, objects and empty values into display text. */
function formatCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

`;

/** React can't render booleans or objects directly. Checks every row, as values can be mixed. */
const needsFormatting = (column: ColumnConfig, rows: Row[]) =>
  rows.some((row) => {
    const value = getByPath(row, column.accessorKey);
    return typeof value === "boolean" || (typeof value === "object" && value !== null);
  });

/** The keys `path` goes through, from the first row that has it. */
function findKeys(rows: Row[], path: string): string[] | null {
  for (const row of rows) {
    const keys = resolvePath(row, path);
    if (keys) return keys;
  }
  return null;
}

type RenderColumnOptions = { id: string | null; isFormatted: boolean };

function renderColumn(
  column: ColumnConfig,
  rows: Row[],
  { id, isFormatted }: RenderColumnOptions,
): string {
  const props: string[] = [];

  // TanStack reads every dot as nesting, so keys that contain one need a function and an id.
  const keys = findKeys(rows, column.accessorKey);
  const hasDottedKey = keys?.some((key) => key.includes("."));
  if (hasDottedKey) id ??= column.accessorKey;

  if (id) props.push(`id: ${str(id)}`);
  props.push(`header: ${str(column.header)}`);
  if (!column.sortable) props.push("enableSorting: false");

  if (isFormatted) props.push("cell: (info) => formatCell(info.getValue())");

  const meta = [
    column.align !== "left" && `className: ${str(ALIGN_CLASSES[column.align])}`,
    getCellClassName(column) && `cellClassName: ${str(getCellClassName(column))}`,
    column.pin !== "none" && `pin: ${str(column.pin)}, width: ${column.width}`,
  ].filter(Boolean);
  if (meta.length) props.push(`meta: { ${meta.join(", ")} }`);

  const accessor =
    keys && hasDottedKey
      ? `(row) => ${renderAccess("row", keys, { optional: true })}`
      : str(column.accessorKey);

  return `  col.accessor(${accessor}, { ${props.join(", ")} }),`;
}

/** Only what TanStack wouldn't come up with itself: it turns "address.city" into "address_city". */
function getColumnId(key: string, count: number, isPaged: boolean): string | null {
  if (count > 1) return `${key}_${count}`;
  return isPaged && key.includes(".") ? key : null;
}

type RenderColumnsOptions = {
  formatted: Set<ColumnConfig>;
  /** The ids are sent to the API to sort by, so they have to be the data keys. */
  isPaged: boolean;
};

function renderColumns(
  columns: ColumnConfig[],
  rows: Row[],
  { formatted, isPaged }: RenderColumnsOptions,
): string {
  // Two columns on the same key need explicit ids.
  const seen = new Map<string, number>();

  return columns
    .map((column) => {
      const count = (seen.get(column.accessorKey) ?? 0) + 1;
      seen.set(column.accessorKey, count);
      return renderColumn(column, rows, {
        id: getColumnId(column.accessorKey, count, isPaged),
        isFormatted: formatted.has(column),
      });
    })
    .join("\n");
}

function renderData(source: DataSource, rows: Row[]): string {
  if (source.type === "api") return `const API_URL = ${str(source.url)};`;

  const inline = rows.slice(0, INLINE_ROW_LIMIT);
  const note =
    rows.length > INLINE_ROW_LIMIT
      ? `// First ${INLINE_ROW_LIMIT} of ${rows.length} rows — load the rest from your API.\n`
      : "";
  return `${note}const data: Row[] = ${JSON.stringify(inline, null, 2)};`;
}

/** Stops on an error status. Without it, an error answer would look like "No data found". */
const READ_RESPONSE = `if (!response.ok) throw new Error(\`The API answered with status \${response.status}\`);
        return response.json();`;

function getDataKeys(source: ApiSource) {
  return source.dataKeys ?? source.dataPath.split(".").filter(Boolean);
}

const URL_STATE_HOOK = `  // The view comes from the link, and every change goes back into it.
  const { tableProps } = useTableUrlState({ columns });
`;

function getTotalKeys({ paging, totals }: PagedSource) {
  return (
    totals?.find((keys) => keys.join(".") === paging.totalPath) ??
    paging.totalPath.split(".").filter(Boolean)
  );
}

/** The type of what the API sends, as far as the example reads it. */
function renderResponseType(source: ApiSource, isPaged: boolean): string {
  type Reads = { keys: string[]; type: string }[];

  const render = (reads: Reads): string => {
    const own = reads.filter(({ keys }) => !keys.length).map(({ type }) => type);
    const names = [...new Set(reads.flatMap(({ keys }) => keys.slice(0, 1)))];
    const fields = names.map((name) => {
      const inside = reads.filter(({ keys }) => keys[0] === name);
      return `${str(name)}: ${render(inside.map(({ keys, type }) => ({ keys: keys.slice(1), type })))};`;
    });
    return [...own, ...(fields.length ? [`{ ${fields.join(" ")} }`] : [])].join(" & ");
  };

  const reads: Reads = [{ keys: getDataKeys(source), type: "Row[]" }];
  if (isPaged) {
    const keys = getTotalKeys(source as PagedSource);
    if (keys.length) reads.push({ keys, type: "number" });
  }
  return `type ApiResponse = ${render(reads)};\n`;
}

/** Types only describe the answer. This stops on a different one, which would break the table. */
const renderReadRows = (
  source: ApiSource,
) => `const rows = ${renderAccess("json", getDataKeys(source))};
        if (!Array.isArray(rows)) throw new Error("The API didn't send a list of rows");`;

function renderComponent(source: DataSource, rowIdProp: string, urlState: boolean): string {
  const tableProps = urlState ? " {...tableProps}" : "";
  const hook = urlState ? `${URL_STATE_HOOK}\n` : "";

  if (source.type !== "api") {
    return `export function ExampleTable() {
${hook}  return <DataTable${tableProps} data={data} columns={columns}${rowIdProp} />;
}`;
  }

  return `export function ExampleTable() {
${hook}  const [data, setData] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        ${READ_RESPONSE}
      })
      .then((json: ApiResponse) => {
        ${renderReadRows(source)}
        setData(rows);
      })
      .catch((error) => {
        console.error("Failed to load table data", error);
        setHasFailed(true);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <DataTable${tableProps}
      data={data}
      columns={columns}
      isLoading={isLoading}
      emptyMessage={hasFailed ? "The data couldn't be loaded" : undefined}${rowIdProp}
    />
  );
}`;
}

/** The request side of an example that asks for one page at a time. */
function renderBuildUrl({ pageSize, search }: TableAppearance, urlState: boolean): string {
  const comment = search
    ? "The address of one page of the search results, in the order the user picked."
    : "The address of one page, in the order the user picked.";

  const type = urlState ? "TableView" : "PageRequest";
  const parameters = search
    ? `{ page, sorting, search }: ${type}`
    : urlState
      ? `{ page, sorting }: ${type}`
      : "page: number, sorting: SortingState";

  return `const PAGE_SIZE = ${pageSize};
${search && !urlState ? "/** How long to wait (ms) after the last key before asking the API. */\nconst SEARCH_DELAY = 300;\n" : ""}
/**
 * ${comment}
 * Every API has its own names for these parameters: change them to match yours.
 */
function buildUrl(${parameters}) {
  const url = new URL(API_URL);
  url.searchParams.set("page", String(page)); // the first page is 1
  url.searchParams.set("limit", String(PAGE_SIZE));

  // Shift + click sorts by more than one column. This sends the first.
  const [sort] = sorting;
  if (sort) {
    url.searchParams.set("sort", sort.id);
    url.searchParams.set("order", sort.desc ? "desc" : "asc");
  }
${search ? '  if (search.trim()) url.searchParams.set("search", search.trim());\n' : ""}  return url.toString();
}`;
}

function renderPagedComponent(
  { search }: TableAppearance,
  source: PagedSource,
  { rowIdProp, urlState }: { rowIdProp: string; urlState: boolean },
): string {
  const totalKeys = getTotalKeys(source);

  const read = totalKeys.length
    ? `.then((response) => {
        ${READ_RESPONSE}
      })
      .then((json: ApiResponse) => {
        ${renderReadRows(source)}
        setAnswer({ request, rows, total: ${renderAccess("json", totalKeys)}, hasFailed: false });
      })`
    : `.then(async (response) => {
        if (!response.ok) throw new Error(\`The API answered with status \${response.status}\`);
        const json: ApiResponse = await response.json();
        ${renderReadRows(source)}
        // An API on another domain has to list this header in Access-Control-Expose-Headers.
        const total = Number(response.headers.get("X-Total-Count"));
        setAnswer({ request, rows, total, hasFailed: false });
      })`;

  const load = `fetch(buildUrl(${search || urlState ? "request" : "request.page, request.sorting"}), { signal: controller.signal })
      ${read}
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load table data", error);
        // Keeps the total, so the page buttons stay.
        setAnswer((last) => ({ request, rows: [], total: last?.total ?? 0, hasFailed: true }));
      });`;

  if (urlState) return renderPagedUrlComponent({ search, load, rowIdProp });

  const effect = search
    ? `const load = () => {
      ${load}
    };
    // Waits until the typing stops. Everything else is asked for right away.
    const timer = setTimeout(load, request.isTyping ? SEARCH_DELAY : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };`
    : `${load}

    return () => controller.abort();`;

  // A click after typing shouldn't wait for the typing to stop.
  const notTyping = search ? ", isTyping: false" : "";

  return `type PageRequest = { page: number; sorting: SortingState${search ? "; search: string; isTyping: boolean" : ""} };
type PageAnswer = { request: PageRequest; rows: Row[]; total: number; hasFailed: boolean };

export function ExampleTable() {
  const [request, setRequest] = useState<PageRequest>({ page: 1, sorting: []${search ? ', search: "", isTyping: false' : ""} });
  const [answer, setAnswer] = useState<PageAnswer | null>(null);

  useEffect(() => {
    // A new request cancels the one before it, so a slow page 2 can't replace page 3.
    const controller = new AbortController();

    ${effect}
  }, [request]);

  // The old rows stay, faded, until the new ones are here.
  const isUpdating = answer !== null && answer.request !== request;

  return (
    <DataTable
      data={answer?.rows}
      columns={columns}
      isLoading={!answer}
      className={isUpdating ? "opacity-60" : undefined}
      emptyMessage={
        answer?.hasFailed ? (
          <span role="alert">
            The data couldn&apos;t be loaded.{" "}
            <button type="button" className="underline" onClick={() => setRequest({ ...request${notTyping} })}>
              Try again
            </button>
          </span>
        ) : undefined
      }${rowIdProp}
      sorting={request.sorting}
      onSortingChange={(updater) =>
        // A new order starts at the first page.
        setRequest({${search ? "\n          ...request," : ""}
          page: 1,
          sorting: typeof updater === "function" ? updater(request.sorting) : updater,${search ? "\n          isTyping: false," : ""}
        })
      }${search ? "\n      search={request.search}\n      onSearchChange={(search) => setRequest({ ...request, page: 1, search, isTyping: true })}" : ""}
      pagination={{
        page: request.page,
        pageSize: PAGE_SIZE,
        total: answer?.total ?? 0,
        onPageChange: (page) => setRequest({ ...request, page${notTyping} }),
      }}
    />
  );
}`;
}

/** The same, but the link says what to ask for, so there is no state for it here. */
function renderPagedUrlComponent({
  search,
  load,
  rowIdProp,
}: {
  search: boolean;
  load: string;
  rowIdProp: string;
}): string {
  return `type PageRequest = TableView & { attempt: number };
type PageAnswer = { request: PageRequest; rows: Row[]; total: number; hasFailed: boolean };

export function ExampleTable() {
  // The page and sorting${search ? " (and the search, once the typing stops)" : ""} come from the link.
  const { view, tableProps } = useTableUrlState({ columns });
  const [attempt, setAttempt] = useState(1);
  const [answer, setAnswer] = useState<PageAnswer | null>(null);
  const request = useMemo(() => ({ ...view, attempt }), [view, attempt]);

  useEffect(() => {
    // A new request cancels the one before it, so a slow page 2 can't replace page 3.
    const controller = new AbortController();

    const load = () => {
      ${load}
    };
    // The link is read right after the first render. Waiting for it saves a request for page 1.
    const timer = setTimeout(load);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request]);

  // The old rows stay, faded, until the new ones are here.
  const isUpdating =
    answer !== null && (answer.request !== request${search ? " || tableProps.search !== view.search" : ""});

  return (
    <DataTable
      {...tableProps}
      data={answer?.rows}
      columns={columns}
      isLoading={!answer}
      className={isUpdating ? "opacity-60" : undefined}
      emptyMessage={
        answer?.hasFailed ? (
          <span role="alert">
            The data couldn&apos;t be loaded.{" "}
            <button type="button" className="underline" onClick={() => setAttempt(attempt + 1)}>
              Try again
            </button>
          </span>
        ) : undefined
      }${rowIdProp}
      pagination={{ ...tableProps.pagination, pageSize: PAGE_SIZE, total: answer?.total ?? 0 }}
    />
  );
}`;
}

/** Source of the exported `example-table.tsx`: row type, columns, data and usage. */
export function renderExampleTable({
  appearance,
  columns,
  rows,
  source,
  urlState = false,
}: ExportInput): string {
  const googleFonts = [
    ...new Set(columns.map((column) => getFontOption(column.fontFamily).googleFont)),
  ].filter(Boolean);

  const hasId = rows.length > 0 && isPlainObject(rows[0]) && "id" in rows[0];
  const rowIdProp = hasId ? " getRowId={(row) => String(row.id)}" : "";

  // Reads every row, so do it once per column.
  const formatted = new Set(columns.filter((column) => needsFormatting(column, rows)));
  const formatCell = formatted.size ? FORMAT_CELL_SOURCE : "";

  const isPaged = hasPagedExample(appearance, source);

  return `"use client";

${googleFonts.length ? `// Fonts used: ${googleFonts.join(", ")} — load them in your app (next/font or Google Fonts).\n\n` : ""}${isPaged && !urlState ? 'import type { SortingState } from "@tanstack/react-table";\n' : ""}${source.type === "api" ? `import { useEffect, ${isPaged && urlState ? "useMemo, " : ""}useState } from "react";\n\n` : ""}import { DataTable, createDataTableColumnHelper } from "@/components/data-table";
${urlState ? `import { ${isPaged ? "type TableView, " : ""}useTableUrlState } from "@/hooks/use-table-url-state";\n` : ""}
type Row = ${inferRowType(rows)};
${source.type === "api" ? `\n${renderResponseType(source, isPaged)}` : ""}
${formatCell}const col = createDataTableColumnHelper<Row>();

// Defined outside the component so the reference stays stable between renders.
const columns = col.columns([
${renderColumns(columns, rows, { formatted, isPaged })}
]);

${renderData(source, rows)}
${
  isPaged
    ? `${renderBuildUrl(appearance, urlState)}\n\n${renderPagedComponent(appearance, source, { rowIdProp, urlState })}`
    : `\n${renderComponent(source, rowIdProp, urlState)}`
}
`;
}
