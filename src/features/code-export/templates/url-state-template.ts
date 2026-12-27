import type { TableAppearance } from "@/components/data-table";

/** Include `text` only when `condition` holds — keeps the template readable. */
const when = (condition: boolean, text: string) => (condition ? text : "");

type Parts = { pagination: boolean; search: boolean };

/** Without filters, only the search box is typed in. */
const renderTyping = ({ pagination, search }: Parts) =>
  search
    ? `
  // What was typed, until it is in the link.
  const [typed, setTyped] = useState<string | null>(null);
  const shown: TableView = typed === null ? view : { ...view, ${when(pagination, "page: 1, ")}search: typed };

  useEffect(() => {
    if (typed === null) return;
    const timer = setTimeout(() => {
      // Keeps a key that was pressed just now.
      setTyped((latest) => (latest === typed ? null : latest));
      // Typing doesn't add steps to the browser's history.
      writeLink(prefix, { ...view, ${when(pagination, "page: 1, ")}search: typed }, "replaceState");
    }, TYPING_DELAY);
    return () => clearTimeout(timer);
  }, [typed, view, prefix]);

  // The Back button wins from what was just typed.
  useEffect(() => {
    const forget = () => setTyped(null);
    window.addEventListener("popstate", forget);
    return () => window.removeEventListener("popstate", forget);
  }, []);

  const change = (next: Partial<TableView>) => {
    setTyped(null);
    writeLink(prefix, { ...shown, ...next }, "pushState");
  };
`
    : `
  const change = (next: Partial<TableView>) =>
    writeLink(prefix, { ...view, ...next }, "pushState");
`;

/** With filters, the number fields and the search box share what is typed. */
const renderSharedTyping = (pagination: boolean) => `
  // What was typed, until it is in the link.
  const [typed, setTyped] = useState<Partial<TableView> | null>(null);
  // The same, but never behind: a table with many rows can take a while to show the last key.
  const latest = useRef(typed);
  const shown: TableView = { ...view, ...typed };

  const type = (next: Partial<TableView>) => {
    latest.current = { ...latest.current, ...next${when(pagination, ", page: 1")} };
    setTyped(latest.current);
  };

  useEffect(() => {
    if (!typed) return;
    const timer = setTimeout(() => {
      // Something newer is on its way.
      if (latest.current !== typed) return;
      latest.current = null;
      setTyped(null);
      // Typing doesn't add steps to the browser's history.
      writeLink(prefix, { ...view, ...typed }, "replaceState");
    }, TYPING_DELAY);
    return () => clearTimeout(timer);
  }, [typed, view, prefix]);

  // The Back button wins from what was just typed.
  useEffect(() => {
    const forget = () => {
      latest.current = null;
      setTyped(null);
    };
    window.addEventListener("popstate", forget);
    return () => window.removeEventListener("popstate", forget);
  }, []);

  const change = (next: Partial<TableView>) => {
    const all = { ...view, ...latest.current, ...next };
    latest.current = null;
    setTyped(null);
    writeLink(prefix, all, "pushState");
  };
`;

const FILTER_TYPES = `
type FilterKind = "choice" | "number" | "date";
/** Per column id: a text for a choice, a range for numbers and dates. */
type Filters = Record<string, string | { from?: string; to?: string }>;
`;

const SORTABLE_IDS_SOURCE = `/** The ids of the columns that can be sorted, worked out the way TanStack Table does it. */
function getSortableIds(columns: readonly Column[]): string[] {
  return columns.flatMap((column) => {
    if (column.columns) return getSortableIds(column.columns);
    const hasValue = column.accessorKey !== undefined || column.accessorFn !== undefined;
    const id = column.id ?? String(column.accessorKey ?? "").replaceAll(".", "_");
    return id && hasValue && column.enableSorting !== false ? [id] : [];
  });
}
`;

/** With filters, two functions need the ids. */
const COLUMN_IDS_SOURCE = `/** The id of a column with a value, worked out the way TanStack Table does it. */
function getColumnId({ id, accessorKey, accessorFn }: Column): string {
  if (accessorKey === undefined && accessorFn === undefined) return "";
  return id ?? String(accessorKey ?? "").replaceAll(".", "_");
}

/** The ids of the columns that can be sorted. */
function getSortableIds(columns: readonly Column[]): string[] {
  return columns.flatMap((column) => {
    if (column.columns) return getSortableIds(column.columns);
    const id = getColumnId(column);
    return id && column.enableSorting !== false ? [id] : [];
  });
}

/** The columns with a filter: their id and the kind of filter. */
function getFilterKinds(columns: readonly Column[]): [id: string, kind: FilterKind][] {
  return columns.flatMap((column) => {
    if (column.columns) return getFilterKinds(column.columns);
    const id = getColumnId(column);
    const kind = column.meta?.filter;
    return id && kind ? [[id, kind] as [string, FilterKind]] : [];
  });
}
`;

const PARSE_FILTERS_SOURCE = `
/** Reads \`filter.status=paid\` and \`filter.amount=100..500\`, where one of the ends can be missing. */
function parseFilters(params: URLSearchParams, kinds: [id: string, kind: FilterKind][]): Filters {
  const filters: Filters = {};
  for (const [id, kind] of kinds) {
    const value = params.get(FILTER + id);
    if (!value) continue;
    if (kind === "choice") {
      filters[id] = value;
      continue;
    }
    const [, from, to] = /^(.*?)\\.\\.(.*)$/.exec(value) ?? [];
    const isValid = kind === "date" ? isDate : isNumber;
    if ((from || to) && [from, to].every((end) => !end || isValid(end))) filters[id] = { from, to };
  }
  return filters;
}

/** What a number field accepts. Anything else would filter while the field looks empty. */
const isNumber = (text: string) =>
  /^-?(\\d+|\\d*\\.\\d+)(e[+-]?\\d+)?$/i.test(text) && Number.isFinite(Number(text));

/** A day that exists, as "2026-10-14". */
function isDate(text: string) {
  const date = new Date(\`\${text}T00:00:00Z\`);
  return (
    /^[1-9]\\d{3}-\\d{2}-\\d{2}$/.test(text) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(text)
  );
}
`;

/**
 * Source of the exported `use-table-url-state.ts`: a hook that keeps the table's page, sorting,
 * search and filters in the link. What the table doesn't have is left out.
 */
export function renderUrlState(
  { pagination, search }: TableAppearance,
  { filters }: { filters: boolean },
): string {
  const isTyped = search || filters;
  const names = [pagination && "page", "sort", search && "search"].filter(Boolean);

  const example = [pagination && "page=3", "sort=total.desc", search && "search=ada"]
    .filter(Boolean)
    .join("&");

  return `"use client";

import type { SortingState, Updater } from "@tanstack/react-table";
import { ${when(isTyped, "useEffect, ")}useMemo, ${when(filters, "useRef, ")}${when(isTyped, "useState, ")}useSyncExternalStore } from "react";

/**
 * Keeps the table's view in the link, e.g. ?${example}${when(filters, "\n * Filters go by column id: ?filter.status=paid&filter.amount=100..500")}
 * A refresh, a shared link and the Back button then all show the same view.
 */

const PARAMS = ${JSON.stringify(names)};
${when(filters, '/** Goes before the column id, so a column called "page" can\'t get in the way. */\nconst FILTER = "filter.";\n')}${when(
    isTyped,
    `
/**
 * How long to wait (ms) after the last key before changing the link. Don't leave it out:
 * browsers limit how often a page can do that, and Safari throws an error.
 */
const TYPING_DELAY = 300;
`,
  )}
/** The browser only reports Back and Forward, so the hook reports its own changes. */
const LINK_CHANGE = "table-link-change";
${when(filters, FILTER_TYPES)}
export type TableView = {
  ${when(pagination, "/** The first page is 1. */\n  page: number;")}
  sorting: SortingState;
  ${when(search, "search: string;")}${when(filters, "\nfilters: Filters;")}
};

type Column = {
  id?: string;
  accessorKey?: unknown;
  accessorFn?: unknown;
  enableSorting?: boolean;${when(filters, "\nmeta?: { filter?: FilterKind };")}
  columns?: readonly Column[];
};

type UrlStateOptions = {
  /** The table's columns. A link that sorts${when(filters, " or filters")} by anything else is ignored. */
  columns: readonly Column[];
  /** Goes before every name in the link. Give each table its own if a page has more than one. */
  prefix?: string;
};

export function useTableUrlState({ columns, prefix = "" }: UrlStateOptions) {
  // A server doesn't know the whole link, so the first render uses the defaults. The link is
  // read right after, which avoids a hydration error.
  const link = useSyncExternalStore(
    subscribe,
    () => readLink(prefix),
    () => "",
  );
  const sortable = JSON.stringify(getSortableIds(columns));
  ${
    filters
      ? `const filterKinds = JSON.stringify(getFilterKinds(columns));
  const view = useMemo(
    () => parseLink(link, JSON.parse(sortable), JSON.parse(filterKinds)),
    [link, sortable, filterKinds],
  );`
      : "const view = useMemo(() => parseLink(link, JSON.parse(sortable)), [link, sortable]);"
  }
${filters ? renderSharedTyping(pagination) : renderTyping({ pagination, search })}
  const { ${when(pagination, "page, ")}sorting${when(search, ", search")}${when(filters, ", filters")} } = ${isTyped ? "shown" : "view"};

  return {
    /** What the link says.${when(isTyped, " Load your data with this: it waits until the typing stops.")} */
    view,
    /** Everything the table needs: \`<DataTable {...tableProps} />\`. */
    tableProps: {
      sorting,
      onSortingChange: (updater: Updater<SortingState>) =>
        change({
          sorting: typeof updater === "function" ? updater(sorting) : updater,
          ${when(pagination, "page: 1,")}
        }),
      ${when(search, `search,\n      onSearchChange: (next: string) => ${filters ? "type({ search: next })" : "setTyped(next)"},`)}${when(
        filters,
        `\nfilters,
      onFiltersChange: (next: Filters, isTyping: boolean) =>
        isTyping ? type({ filters: next }) : change({ filters: next, ${when(pagination, "page: 1")} }),`,
      )}
      ${when(pagination, "pagination: { page, onPageChange: (next: number) => change({ page: next }) },")}
    },
  };
}

function subscribe(onChange: () => void) {
  // Notices other links and your router too, in browsers that can. It waits for the router to
  // finish, as React doesn't allow updates while it is still busy with the last one.
  const { navigation } = window as Window & { navigation?: EventTarget };
  const onNavigate = () => queueMicrotask(onChange);

  window.addEventListener("popstate", onChange);
  window.addEventListener(LINK_CHANGE, onChange);
  navigation?.addEventListener("currententrychange", onNavigate);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(LINK_CHANGE, onChange);
    navigation?.removeEventListener("currententrychange", onNavigate);
  };
}

/** Only this table's part of the link, so other changes to it don't matter. */
function readLink(prefix: string, params = new URLSearchParams(window.location.search)) {
  const own = new URLSearchParams();
  for (const name of PARAMS) {
    for (const value of params.getAll(prefix + name)) own.append(name, value);
  }${when(
    filters,
    `\nfor (const [name, value] of params) {
    if (name.startsWith(prefix + FILTER)) own.append(name.slice(prefix.length), value);
  }
  // The same view always gives the same text.
  own.sort();`,
  )}
  return own.toString();
}

/** Anything can be in a link. Whatever doesn't make sense falls back to the default. */
function parseLink(link: string, sortable: string[]${when(filters, ", filterKinds: [id: string, kind: FilterKind][]")}): TableView {
  const params = new URLSearchParams(link);
  ${when(pagination, 'const page = params.get("page") ?? "";')}

  const sorting: SortingState = [];
  for (const sort of params.getAll("sort")) {
    // The last dot, because an id can contain dots itself.
    const dot = sort.lastIndexOf(".");
    const id = sort.slice(0, dot);
    const direction = sort.slice(dot + 1);
    const isValid = sortable.includes(id) && (direction === "asc" || direction === "desc");
    if (isValid && !sorting.some((other) => other.id === id)) {
      sorting.push({ id, desc: direction === "desc" });
    }
  }

  return {
    ${when(pagination, "page: /^[1-9]\\d{0,8}$/.test(page) ? Number(page) : 1,")}
    sorting,
    ${when(search, 'search: params.get("search") ?? "",')}${when(filters, "\nfilters: parseFilters(params, filterKinds),")}
  };
}
${when(filters, PARSE_FILTERS_SOURCE)}
/** Leaves out what is at its default, and keeps everything else that is in the link. */
function writeLink(prefix: string, view: TableView, method: "pushState" | "replaceState") {
  const url = new URL(window.location.href);
  const params = url.searchParams;

  for (const name of PARAMS) params.delete(prefix + name);${when(
    filters,
    `\nfor (const name of [...params.keys()]) {
    if (name.startsWith(prefix + FILTER)) params.delete(name);
  }`,
  )}
  ${when(pagination, "if (view.page > 1) params.set(`${prefix}page`, String(view.page));")}
  for (const { id, desc } of view.sorting) {
    params.append(\`\${prefix}sort\`, \`\${id}.\${desc ? "desc" : "asc"}\`);
  }
  ${when(search, "if (view.search) params.set(`${prefix}search`, view.search);")}${when(
    filters,
    `\nfor (const [id, filter] of Object.entries(view.filters)) {
    const value =
      typeof filter === "string" ? filter : \`\${filter.from ?? ""}..\${filter.to ?? ""}\`;
    params.set(prefix + FILTER + id, value);
  }`,
  )}

  if (readLink(prefix, params) === readLink(prefix)) return;
  window.history[method](null, "", url.href);
  window.dispatchEvent(new Event(LINK_CHANGE));
}

${filters ? COLUMN_IDS_SOURCE : SORTABLE_IDS_SOURCE}`;
}
