import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { constructFilterFn } from "@tanstack/react-table";
import { type RefObject, useState, useTransition } from "react";

import type { TableClasses } from "./appearance";

// Note: the code exporter writes a copy of everything below — keep them in sync.

/**
 * What the search looks at in a cell. Objects are left out: there is no text in them the
 * user could have seen. List items stay on their own lines, so a match can't span two.
 */
function getSearchText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(getSearchText).join("\n");
  return typeof value === "object" ? "" : String(value).toLowerCase();
}

/** Finds the search text anywhere in a cell. Capital letters don't matter. */
export const searchFilterFn = constructFilterFn({
  filter: (text: string, query: string) => text.includes(query),
  resolveFilterValue: (query) => String(query).toLowerCase(),
  resolveDataValue: getSearchText,
});

type DataTableSearchProps = {
  classes: TableClasses;
  /** Shares a bar with the filters, which has the space and the line around it. */
  isInBar: boolean;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder: string;
  /** Read out by screen readers after a search. */
  status: string;
  inputRef: RefObject<HTMLInputElement | null>;
};

export function DataTableSearch({
  classes,
  isInBar,
  value,
  onChange,
  onClear,
  placeholder,
  status,
  inputRef,
}: DataTableSearchProps) {
  // Typing shows at once. Redrawing the rows may take longer, and a new key interrupts it.
  const [typed, setTyped] = useState(value);
  const [isPending, startTransition] = useTransition();
  const shown = isPending ? typed : value;

  const change = (next: string) => {
    setTyped(next);
    startTransition(() => onChange(next));
  };

  return (
    <div className={isInBar ? classes.searchInBar : classes.search}>
      <div className={classes.searchBox}>
        <MagnifyingGlassIcon size={16} weight="bold" className={classes.searchIcon} />
        <input
          ref={inputRef}
          type="search"
          value={shown}
          onChange={(event) => change(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder || "Search"}
          autoComplete="off"
          className={classes.searchInput}
        />
        {shown && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className={classes.searchClear}
          >
            <XIcon size={14} weight="bold" />
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
