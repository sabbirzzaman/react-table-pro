import type { CSSProperties } from "react";

/** Logical sides: "start" is left in LTR layouts (right in RTL), "end" the opposite. */
export type ColumnPin = "start" | "end";

/** Width used for a pinned column without `meta.width`. */
export const DEFAULT_PIN_WIDTH = 160;

type PinnableColumn = {
  id: string;
  columnDef: { meta?: { pin?: ColumnPin; width?: number } };
};

export type PinInfo = {
  style: CSSProperties;
  /** The pinned column next to the scrolling area — gets a divider. */
  edge: ColumnPin | null;
};

const pinRank = (column: PinnableColumn) => {
  const pin = column.columnDef.meta?.pin;
  return pin === "start" ? 0 : pin === "end" ? 2 : 1;
};

/** Start-pinned first, end-pinned last; order within each group is kept. */
export function sortByPin<T>(items: T[], getColumn: (item: T) => PinnableColumn): T[] {
  return [...items].sort((a, b) => pinRank(getColumn(a)) - pinRank(getColumn(b)));
}

/**
 * Sticky offsets for pinned columns, keyed by column id. Pinned columns get a fixed
 * width so each offset is simply the sum of the widths before it.
 *
 * Note: the code exporter writes a copy of this function — keep them in sync.
 */
export function getPinLayout(columns: PinnableColumn[]): Map<string, PinInfo> {
  const layout = new Map<string, PinInfo>();

  const place = (pin: ColumnPin, ordered: PinnableColumn[]) => {
    const pinned = ordered.filter((column) => column.columnDef.meta?.pin === pin);
    let offset = 0;

    pinned.forEach((column, index) => {
      const width = column.columnDef.meta?.width ?? DEFAULT_PIN_WIDTH;
      layout.set(column.id, {
        style: {
          [pin === "start" ? "insetInlineStart" : "insetInlineEnd"]: offset,
          width,
          minWidth: width,
          maxWidth: width,
        },
        edge: index === pinned.length - 1 ? pin : null,
      });
      offset += width;
    });
  };

  place("start", columns);
  place("end", [...columns].reverse());
  return layout;
}
