/** Values available to the "show total" text. */
export type TotalValues = {
  from: number;
  to: number;
  total: number;
  page: number;
  pageCount: number;
};

export type TotalFormat = "range" | "compact" | "pages" | "total";

/** `{token}` placeholders are replaced with `TotalValues`. */
export const TOTAL_FORMATS: Record<TotalFormat, { label: string; template: string }> = {
  range: { label: "Showing 1–10 of 42", template: "Showing {from}–{to} of {total}" },
  compact: { label: "1–10 of 42", template: "{from}–{to} of {total}" },
  pages: { label: "Page 1 of 5", template: "Page {page} of {pageCount}" },
  total: { label: "Total: 42", template: "Total: {total}" },
};

export type TotalSegment =
  { type: "text"; value: string } | { type: "value"; key: keyof TotalValues };

/** "Showing {from}–{to}" → [text "Showing ", value from, text "–", value to]. */
export function splitTotalTemplate(template: string): TotalSegment[] {
  return template
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("{")
        ? { type: "value", key: part.slice(1, -1) as keyof TotalValues }
        : { type: "text", value: part },
    );
}

export function getTotalValues(page: number, pageSize: number, total: number): TotalValues {
  return {
    from: total === 0 ? 0 : (page - 1) * pageSize + 1,
    to: Math.min(page * pageSize, total),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export type PageItem = number | "start-ellipsis" | "end-ellipsis";

/**
 * Page buttons to render, e.g. page 6 of 20 → [1, …, 5, 6, 7, …, 20].
 * Always 7 slots once there are more than 7 pages, so the bar doesn't jump around.
 *
 * Note: the code exporter writes a copy of this function — keep them in sync.
 */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "end-ellipsis", pageCount];
  if (page >= pageCount - 3) {
    return [1, "start-ellipsis", ...Array.from({ length: 5 }, (_, i) => pageCount - 4 + i)];
  }
  return [1, "start-ellipsis", page - 1, page, page + 1, "end-ellipsis", pageCount];
}
