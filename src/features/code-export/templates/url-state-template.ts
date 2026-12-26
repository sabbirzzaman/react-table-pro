import type { TableAppearance } from "@/components/data-table";

/** Include `text` only when `condition` holds — keeps the template readable. */
const when = (condition: boolean, text: string) => (condition ? text : "");

/**
 * Source of the exported `use-table-url-state.ts`: a hook that keeps the table's page, sorting
 * and search in the link. Page and search are left out when the table doesn't have them.
 */
export function renderUrlState({ pagination, search }: TableAppearance): string {
  const names = [pagination && "page", "sort", search && "search"].filter(Boolean);

  const example = [pagination && "page=3", "sort=total.desc", search && "search=ada"]
    .filter(Boolean)
    .join("&");

  return `"use client";

import type { SortingState, Updater } from "@tanstack/react-table";
import { ${when(search, "useEffect, ")}useMemo, ${when(search, "useState, ")}useSyncExternalStore } from "react";

/**
 * Keeps the table's view in the link, e.g. ?${example}
 * A refresh, a shared link and the Back button then all show the same view.
 */

const PARAMS = ${JSON.stringify(names)};
${when(
  search,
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

export type TableView = {
  ${when(pagination, "/** The first page is 1. */\n  page: number;")}
  sorting: SortingState;
  ${when(search, "search: string;")}
};

type Column = {
  id?: string;
  accessorKey?: unknown;
  accessorFn?: unknown;
  enableSorting?: boolean;
  columns?: readonly Column[];
};

type UrlStateOptions = {
  /** The table's columns. A link that sorts by anything else is ignored. */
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
  const view = useMemo(() => parseLink(link, JSON.parse(sortable)), [link, sortable]);
${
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
`
}
  const { ${when(pagination, "page, ")}sorting${when(search, ", search")} } = ${search ? "shown" : "view"};

  return {
    /** What the link says.${when(search, " Load your data with this: it waits until the typing stops.")} */
    view,
    /** Everything the table needs: \`<DataTable {...tableProps} />\`. */
    tableProps: {
      sorting,
      onSortingChange: (updater: Updater<SortingState>) =>
        change({
          sorting: typeof updater === "function" ? updater(sorting) : updater,
          ${when(pagination, "page: 1,")}
        }),
      ${when(search, "search,\n      onSearchChange: (next: string) => setTyped(next),")}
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
  }
  return own.toString();
}

/** Anything can be in a link. Whatever doesn't make sense falls back to the default. */
function parseLink(link: string, sortable: string[]): TableView {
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
    ${when(search, 'search: params.get("search") ?? "",')}
  };
}

/** Leaves out what is at its default, and keeps everything else that is in the link. */
function writeLink(prefix: string, view: TableView, method: "pushState" | "replaceState") {
  const url = new URL(window.location.href);
  const params = url.searchParams;

  for (const name of PARAMS) params.delete(prefix + name);
  ${when(pagination, "if (view.page > 1) params.set(`${prefix}page`, String(view.page));")}
  for (const { id, desc } of view.sorting) {
    params.append(\`\${prefix}sort\`, \`\${id}.\${desc ? "desc" : "asc"}\`);
  }
  ${when(search, "if (view.search) params.set(`${prefix}search`, view.search);")}

  if (readLink(prefix, params) === readLink(prefix)) return;
  window.history[method](null, "", url.href);
  window.dispatchEvent(new Event(LINK_CHANGE));
}

/** The ids of the columns that can be sorted, worked out the way TanStack Table does it. */
function getSortableIds(columns: readonly Column[]): string[] {
  return columns.flatMap((column) => {
    if (column.columns) return getSortableIds(column.columns);
    const hasValue = column.accessorKey !== undefined || column.accessorFn !== undefined;
    const id = column.id ?? String(column.accessorKey ?? "").replaceAll(".", "_");
    return id && hasValue && column.enableSorting !== false ? [id] : [];
  });
}
`;
}
