import type { TableAppearance } from "@/components/data-table";
import { isPlainObject } from "@/features/playground/lib/object-paths";
import type { ColumnConfig, DataSource, Row } from "@/features/playground/types";

import { type PagedSource, hasPagedExample } from "../paged-example";
import type { ExportInput } from "../types";
import { renderColumnParts } from "./columns-template";
import { renderAccess } from "./render-access";

type ApiSource = Extract<DataSource, { type: "api" }>;

/** Inline data is capped so the exported file stays readable. */
const INLINE_ROW_LIMIT = 50;

const str = (value: string) => JSON.stringify(value);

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

type PagedOptions = {
  rowIdProp: string;
  urlState: boolean;
  /** The columns with a filter. */
  filtered: ColumnConfig[];
};

/** Keys in a number field arrive one by one, like in the search box. Other filters don't. */
const hasNumberFilter = (columns: ColumnConfig[]) =>
  columns.some((column) => column.filter === "number");

/** Puts the filters in the address, by column id, which is the data key here. */
function renderFilterParameters(filtered: ColumnConfig[]): string {
  if (!filtered.length) return "";
  const names = filtered.flatMap(({ accessorKey: key, filter }) =>
    filter === "choice" ? [key] : [`${key}_from`, `${key}_to`],
  );
  return `
  // The filters that are set: ${[...new Set(names)].join(", ")}
  for (const [name, filter] of Object.entries(filters)) {
    if (typeof filter === "string") {
      url.searchParams.set(name, filter);
    } else {
      if (filter.from) url.searchParams.set(\`\${name}_from\`, filter.from);
      if (filter.to) url.searchParams.set(\`\${name}_to\`, filter.to); // up to and including
    }
  }
`;
}

/** The request side of an example that asks for one page at a time. */
function renderBuildUrl(
  { pageSize, search }: TableAppearance,
  { urlState, filtered }: PagedOptions,
): string {
  const hasFilters = filtered.length > 0;
  const rows = hasFilters
    ? ` of the rows that match the ${search ? "search and the " : ""}filters`
    : search
      ? " of the search results"
      : "";
  const lineBreak = hasFilters && search ? "\n *" : "";
  const comment = `The address of one page${rows},${lineBreak} in the order the user picked.`;

  const type = urlState ? "TableView" : "PageRequest";
  const parameters =
    search || hasFilters || urlState
      ? `{ page, sorting${search ? ", search" : ""}${hasFilters ? ", filters" : ""} }: ${type}`
      : "page: number, sorting: SortingState";

  const delay = hasFilters ? "TYPING_DELAY" : "SEARCH_DELAY";
  const isTyped = search || hasNumberFilter(filtered);

  return `const PAGE_SIZE = ${pageSize};
${isTyped && !urlState ? `/** How long to wait (ms) after the last key before asking the API. */\nconst ${delay} = 300;\n` : ""}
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
${search ? '  if (search.trim()) url.searchParams.set("search", search.trim());\n' : ""}${renderFilterParameters(filtered)}  return url.toString();
}`;
}

function renderPagedComponent(
  { search }: TableAppearance,
  source: PagedSource,
  { rowIdProp, urlState, filtered }: PagedOptions,
): string {
  const hasFilters = filtered.length > 0;
  const isTyped = search || hasNumberFilter(filtered);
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

  const load = `fetch(buildUrl(${search || hasFilters || urlState ? "request" : "request.page, request.sorting"}), { signal: controller.signal })
      ${read}
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load table data", error);
        // Keeps the total, so the page buttons stay.
        setAnswer((last) => ({ request, rows: [], total: last?.total ?? 0, hasFailed: true }));
      });`;

  if (urlState) return renderPagedUrlComponent({ search, hasFilters, load, rowIdProp });

  const effect = isTyped
    ? `const load = () => {
      ${load}
    };
    // Waits until the typing stops. Everything else is asked for right away.
    const timer = setTimeout(load, request.isTyping ? ${hasFilters ? "TYPING_DELAY" : "SEARCH_DELAY"} : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };`
    : `${load}

    return () => controller.abort();`;

  // A click after typing shouldn't wait for the typing to stop.
  const notTyping = isTyped ? ", isTyping: false" : "";

  const nextSorting = 'typeof updater === "function" ? updater(request.sorting) : updater';
  const code = hasFilters
    ? {
        change: `
  // Starts from the latest request: clearing the search and the filters are two changes in a row.
  const change = (next: Partial<PageRequest>) =>
    setRequest((last) => ({ ...last${notTyping}, ...next }));
`,
        retry: "change({})",
        onSortingChange: `// A new order starts at the first page.
        change({ page: 1, sorting: ${nextSorting} })`,
        onSearchChange: "change({ page: 1, search, isTyping: true })",
        onPageChange: "change({ page })",
      }
    : {
        change: "",
        retry: `setRequest({ ...request${notTyping} })`,
        onSortingChange: `// A new order starts at the first page.
        setRequest({${search ? "\n          ...request," : ""}
          page: 1,
          sorting: ${nextSorting},${search ? "\n          isTyping: false," : ""}
        })`,
        onSearchChange: "setRequest({ ...request, page: 1, search, isTyping: true })",
        onPageChange: `setRequest({ ...request, page${notTyping} })`,
      };

  const fields = [
    ["page", "number", "1"],
    ["sorting", "SortingState", "[]"],
    ...(search ? [["search", "string", '""']] : []),
    ...(hasFilters ? [["filters", "DataTableFilters", "{}"]] : []),
    ...(isTyped ? [["isTyping", "boolean", "false"]] : []),
  ];

  const filterProps = hasNumberFilter(filtered)
    ? "onFiltersChange={(filters, isTyping) => change({ page: 1, filters, isTyping })}"
    : "onFiltersChange={(filters) => change({ page: 1, filters })}";

  return `type PageRequest = { ${fields.map(([name, type]) => `${name}: ${type}`).join("; ")} };
type PageAnswer = { request: PageRequest; rows: Row[]; total: number; hasFailed: boolean };

export function ExampleTable() {
  const [request, setRequest] = useState<PageRequest>({ ${fields.map(([name, , value]) => `${name}: ${value}`).join(", ")} });
  const [answer, setAnswer] = useState<PageAnswer | null>(null);

  useEffect(() => {
    // A new request cancels the one before it, so a slow page 2 can't replace page 3.
    const controller = new AbortController();

    ${effect}
  }, [request]);
${code.change}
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
            <button type="button" className="underline" onClick={() => ${code.retry}}>
              Try again
            </button>
          </span>
        ) : undefined
      }${rowIdProp}
      sorting={request.sorting}
      onSortingChange={(updater) =>
        ${code.onSortingChange}
      }${search ? `\n      search={request.search}\n      onSearchChange={(search) => ${code.onSearchChange}}` : ""}${hasFilters ? `\n      filters={request.filters}\n      ${filterProps}` : ""}
      pagination={{
        page: request.page,
        pageSize: PAGE_SIZE,
        total: answer?.total ?? 0,
        onPageChange: (page) => ${code.onPageChange},
      }}
    />
  );
}`;
}

/** The same, but the link says what to ask for, so there is no state for it here. */
function renderPagedUrlComponent({
  search,
  hasFilters,
  load,
  rowIdProp,
}: {
  search: boolean;
  hasFilters: boolean;
  load: string;
  rowIdProp: string;
}): string {
  const comment = hasFilters
    ? "The view comes from the link. What is typed is in it once the typing stops."
    : `The page and sorting${search ? " (and the search, once the typing stops)" : ""} come from the link.`;
  const isTyping = [
    search && "tableProps.search !== view.search",
    hasFilters && "tableProps.filters !== view.filters",
  ]
    .filter(Boolean)
    .map((check) => ` || ${check}`)
    .join("");

  return `type PageRequest = TableView & { attempt: number };
type PageAnswer = { request: PageRequest; rows: Row[]; total: number; hasFailed: boolean };

export function ExampleTable() {
  // ${comment}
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
    answer !== null && (answer.request !== request${isTyping});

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

/**
 * Source of the exported `example-table.tsx`: data and usage, with the row type and the columns
 * in front, or imported from `columns.tsx`.
 */
export function renderExampleTable(input: ExportInput): string {
  const { appearance, columns, rows, source, urlState = false, columnsFile = false } = input;
  const parts = columnsFile ? null : renderColumnParts(input);

  const hasId = rows.length > 0 && isPlainObject(rows[0]) && "id" in rows[0];
  const rowIdProp = hasId ? " getRowId={(row) => String(row.id)}" : "";

  const isPaged = hasPagedExample(appearance, source);
  const pagedOptions: PagedOptions = {
    rowIdProp,
    urlState,
    filtered: columns.filter((column) => column.filter !== "none"),
  };
  const tableImports = [
    isPaged && !urlState && pagedOptions.filtered.length > 0 && "type DataTableFilters",
    "DataTable",
    parts && "createDataTableColumnHelper",
  ].filter(Boolean);

  return `"use client";

${parts?.fontNote ?? ""}${isPaged && !urlState ? 'import type { SortingState } from "@tanstack/react-table";\n' : ""}${parts?.iconImport ?? ""}${source.type === "api" ? `import { useEffect, ${isPaged && urlState ? "useMemo, " : ""}useState } from "react";\n\n` : ""}${parts ? "" : 'import { type Row, columns } from "@/components/columns";\n'}import { ${tableImports.join(", ")} } from "@/components/data-table";
${urlState ? `import { ${isPaged ? "type TableView, " : ""}useTableUrlState } from "@/hooks/use-table-url-state";\n` : ""}
${parts?.rowType ?? ""}${source.type === "api" ? `\n${renderResponseType(source, isPaged)}` : ""}
${parts ? `${parts.columns}\n` : ""}${renderData(source, rows)}
${
  isPaged
    ? `${renderBuildUrl(appearance, pagedOptions)}\n\n${renderPagedComponent(appearance, source, pagedOptions)}`
    : `\n${renderComponent(source, rowIdProp, urlState)}`
}
`;
}
