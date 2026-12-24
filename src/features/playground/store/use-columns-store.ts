import { create } from "zustand";
import { persist } from "zustand/middleware";

import { SAMPLE_DATASETS } from "../data/samples";
import { COLUMN_DEFAULTS, createColumn, createColumnsFromRows } from "../lib/columns";
import type { ColumnConfig, Row } from "../types";
import { STORAGE_PREFIX, safeStorage } from "./persist";
import { registerUndo, withUndo } from "./undo";

type ColumnsStore = {
  columns: ColumnConfig[];
  /** Adds a column for `accessorKey` and returns its id. */
  addColumn: (accessorKey: string, rows: Row[]) => string;
  updateColumn: (id: string, patch: Partial<Omit<ColumnConfig, "id">>) => void;
  removeColumn: (id: string) => void;
  /** Moves a column to position `to`, counted after it has been taken out. */
  moveColumn: (id: string, to: number) => void;
  generateFromRows: (rows: Row[]) => void;
};

export const useColumnsStore = create<ColumnsStore>()(
  persist(
    (set, get) => ({
      columns: createColumnsFromRows(SAMPLE_DATASETS.orders.rows),

      addColumn: (accessorKey, rows) => {
        const column = createColumn(accessorKey, rows);
        set((state) => ({ columns: [...state.columns, column] }));
        return column.id;
      },

      updateColumn: (id, patch) =>
        set((state) => ({
          columns: state.columns.map((column) =>
            column.id === id ? { ...column, ...patch } : column,
          ),
        })),

      removeColumn: (id) => {
        const removed = get().columns.find((column) => column.id === id);
        withUndo(`Deleted ${removed?.header || "Untitled"}`, () =>
          set((state) => ({ columns: state.columns.filter((column) => column.id !== id) })),
        );
      },

      moveColumn: (id, to) =>
        set((state) => {
          const column = state.columns.find((candidate) => candidate.id === id);
          if (!column || to < 0 || to >= state.columns.length) return state;

          const columns = state.columns.filter((candidate) => candidate !== column);
          columns.splice(to, 0, column);
          return { columns };
        }),

      generateFromRows: (rows) =>
        withUndo("Columns rebuilt", () => set({ columns: createColumnsFromRows(rows) })),
    }),
    {
      name: `${STORAGE_PREFIX}:columns`,
      version: 1,
      storage: safeStorage,
      skipHydration: true,
      partialize: (state) => ({ columns: state.columns }),
      // Column options added since the save get their defaults.
      merge: (saved, current) => {
        const columns = (saved as Partial<Pick<ColumnsStore, "columns">>)?.columns;
        return columns
          ? { ...current, columns: columns.map((column) => ({ ...COLUMN_DEFAULTS, ...column })) }
          : current;
      },
    },
  ),
);

registerUndo(useColumnsStore, ({ columns }) => ({ columns }));
