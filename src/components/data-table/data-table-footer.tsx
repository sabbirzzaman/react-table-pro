import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

import type { TableAppearance, TableClasses } from "./appearance";
import { TOTAL_FORMATS, getPageItems, getTotalValues, splitTotalTemplate } from "./pagination";

type DataTableFooterProps = {
  appearance: Pick<TableAppearance, "pagination" | "showTotal" | "totalFormat">;
  classes: TableClasses;
  /** 1-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function DataTableFooter({
  appearance,
  classes,
  page,
  pageSize,
  total,
  onPageChange,
}: DataTableFooterProps) {
  // Without pagination everything fits on one "page".
  const values = appearance.pagination
    ? getTotalValues(page, pageSize, total)
    : getTotalValues(1, Math.max(total, 1), total);

  return (
    <div className={classes.footer}>
      {/* Past the last page there is no range to show. */}
      {appearance.showTotal && values.page <= values.pageCount && (
        <p className={classes.total}>
          {splitTotalTemplate(TOTAL_FORMATS[appearance.totalFormat].template).map((segment, i) =>
            segment.type === "text" ? (
              segment.value
            ) : (
              <span key={i} className={cn("tabular-nums", classes.totalValue)}>
                {values[segment.key]}
              </span>
            ),
          )}
        </p>
      )}

      {appearance.pagination && (
        <nav aria-label="Pagination" className={classes.pagination}>
          <button
            type="button"
            className={classes.pageButton}
            disabled={page <= 1}
            onClick={() => onPageChange(Math.min(page - 1, values.pageCount))}
            aria-label="Previous page"
          >
            <CaretLeftIcon size={16} weight="bold" />
          </button>

          {getPageItems(page, values.pageCount).map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                className={classes.pageButton}
                aria-current={item === page ? "page" : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            ) : (
              <span key={item} className={classes.pageEllipsis}>
                …
              </span>
            ),
          )}

          <button
            type="button"
            className={classes.pageButton}
            disabled={page >= values.pageCount}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <CaretRightIcon size={16} weight="bold" />
          </button>
        </nav>
      )}
    </div>
  );
}
