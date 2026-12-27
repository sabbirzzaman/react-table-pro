import { CircleNotchIcon, TrayIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export function DataTableLoading({ children = "Loading..." }: { children?: ReactNode }) {
  return (
    <div className="flex h-56 w-full items-center justify-center gap-2 text-sm text-(--dt-text-muted)">
      <CircleNotchIcon size={20} weight="bold" className="animate-spin text-(--dt-primary)" />
      {children}
    </div>
  );
}

type DataTableNoMatchesProps = {
  /** The search text, or "" without a search. */
  query: string;
  hasFilters?: boolean;
  /** Clears whatever is on. */
  onClear: () => void;
};

/** There is data, but none of it matches the search and the filters. */
export function DataTableNoMatches({
  query,
  hasFilters = false,
  onClear,
}: DataTableNoMatchesProps) {
  return (
    <DataTableEmpty
      title={query ? `No matches for "${query}"` : "No matches"}
      description={
        !hasFilters
          ? "Check the spelling, or try fewer words."
          : query
            ? "The filters are on too, so a match can be hidden by them."
            : "No rows fit these filters."
      }
      action={
        <EmptyAction onClick={onClear}>
          {!hasFilters ? "Clear search" : query ? "Clear search and filters" : "Clear filters"}
        </EmptyAction>
      }
    />
  );
}

type DataTablePastEndProps = { page: number; pageCount: number; onFirstPage: () => void };

/** Server pages: there are rows, but not on this page. */
export function DataTablePastEnd({ page, pageCount, onFirstPage }: DataTablePastEndProps) {
  return (
    <DataTableEmpty
      title={`There is no page ${page}`}
      description={`The last page is ${pageCount}.`}
      action={<EmptyAction onClick={onFirstPage}>Go to page 1</EmptyAction>}
    />
  );
}

function EmptyAction({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded text-sm font-medium text-(--dt-text) underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-(--dt-primary)/40"
    >
      {children}
    </button>
  );
}

export function DataTableEmpty({
  title = "No data found",
  description = "Once there is data, it will show up here.",
  action,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex h-56 w-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-(--dt-primary-soft) text-(--dt-primary)">
        <TrayIcon size={24} weight="duotone" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold wrap-anywhere">{title}</p>
        <p className="max-w-xs text-sm text-(--dt-text-muted)">{description}</p>
      </div>
      {action}
    </div>
  );
}
