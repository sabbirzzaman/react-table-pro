import { sortByPin } from "@/components/data-table";

import type { SectionId } from "../store/use-panel-store";
import type { ColumnConfig } from "../types";
import { getColumnTitle } from "./columns";

/** A part of the previewed table, and the settings it belongs to. */
export type PreviewTarget = {
  element: Element;
  /** Names the part, e.g. "Customer column". */
  label: string;
} & (
  | { columnId: string; setting?: "filter" }
  | { sectionId: Extract<SectionId, `footer/${string}` | "columns/search"> }
);

const SEARCH = "div:has(> div > input[type=search])";
/** One filter, with its label. The button that clears them all isn't in a `div`. */
const FILTER = "[role=group][aria-label=Filters] > div";
const FOOTER = "[data-slot=table-container] + *";

/** Pinned columns are drawn first and last, whatever their place in the list. */
const getDrawnColumns = (columns: ColumnConfig[]) =>
  sortByPin(columns, ({ id, pin }) => ({
    id,
    columnDef: { meta: pin === "none" ? undefined : { pin } },
  }));

/**
 * Finds which part of the table an element is in, from the table's markup alone, so the
 * exported component needs nothing extra for it. `null` for everything that has no settings.
 */
export function getPreviewTarget(from: Element, columns: ColumnConfig[]): PreviewTarget | null {
  const cell = from.closest<HTMLTableCellElement>("th, td");
  if (cell) {
    const column = getDrawnColumns(columns)[cell.cellIndex];
    if (!column) return null;
    return { element: cell, label: `${getColumnTitle(column)} column`, columnId: column.id };
  }

  const search = from.closest(SEARCH);
  if (search) {
    // The button that clears the box keeps working.
    if (from.closest("button")) return null;
    return { element: search, label: "Search box", sectionId: "columns/search" };
  }

  const filter = from.closest(FILTER);
  if (filter) {
    const filters = [...filter.parentElement!.querySelectorAll(":scope > div")];
    // Filters keep the order of the list, also those of pinned columns.
    const column = columns.filter((column) => column.filter !== "none")[filters.indexOf(filter)];
    if (!column) return null;
    return {
      element: filter,
      label: `${getColumnTitle(column)} filter`,
      columnId: column.id,
      setting: "filter",
    };
  }

  const footer = from.closest(FOOTER);
  if (!footer) return null;

  const pagination = from.closest("nav");
  if (pagination) {
    return { element: pagination, label: "Pagination", sectionId: "footer/pagination" };
  }
  const total = from.closest("p");
  if (total) return { element: total, label: "Row count", sectionId: "footer/total" };
  return { element: footer, label: "Whole footer", sectionId: "footer/background" };
}

/** Where to draw around a target, in px from the container's top left corner. */
export type TargetBounds = {
  left: number;
  top: number;
  width: number;
  height: number;
  /** The label lines up with the right edge, so it can't run off the sheet. */
  alignEnd: boolean;
};

/** Measures the visible part of a target: a whole column for cells. `null` if none of it is. */
export function measureTarget(
  target: PreviewTarget,
  columns: ColumnConfig[],
  container: Element,
): TargetBounds | null {
  if (!target.element.isConnected) return null;

  const origin = container.getBoundingClientRect();
  const { left, top, right, bottom } =
    target.element instanceof HTMLTableCellElement
      ? getColumnEdges(target.element, columns)
      : target.element.matches(FILTER)
        ? addSpace(target.element.getBoundingClientRect())
        : target.element.getBoundingClientRect();
  if (right <= left || bottom <= top) return null;

  return {
    left: left - origin.left,
    top: top - origin.top,
    width: right - left,
    height: bottom - top,
    alignEnd: (left + right) / 2 > (origin.left + origin.right) / 2,
  };
}

/** Filters have no space of their own, so the outline would cover the label. */
const addSpace = ({ left, top, right, bottom }: DOMRect, space = 6) => ({
  left: left - space,
  top: top - space,
  right: right + space,
  bottom: bottom + space,
});

/** A column's edges, without what is scrolled out of view or behind the pinned columns. */
function getColumnEdges(cell: HTMLTableCellElement, columns: ColumnConfig[]) {
  const table = cell.closest("table")!;
  const view = table.parentElement!.getBoundingClientRect();
  const rows = table.getBoundingClientRect();
  const own = cell.getBoundingClientRect();
  let { left, right } = view;

  const drawn = getDrawnColumns(columns);
  if (drawn[cell.cellIndex]?.pin === "none") {
    drawn.forEach(({ pin }, index) => {
      const head = table.tHead?.rows[0]?.cells[index]?.getBoundingClientRect();
      if (head && pin === "start") left = Math.max(left, head.right);
      if (head && pin === "end") right = Math.min(right, head.left);
    });
  }

  return {
    left: Math.max(left, own.left),
    right: Math.min(right, own.right),
    top: Math.max(view.top, rows.top),
    bottom: Math.min(view.bottom, rows.bottom),
  };
}
