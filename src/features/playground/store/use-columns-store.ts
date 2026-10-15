import { create } from "zustand";

import { SAMPLE_DATASETS } from "../data/samples";
import { createColumn, createColumnsFromRows } from "../lib/columns";
import type { ColumnConfig, Row } from "../types";

type ColumnsStore = {
  columns: ColumnConfig[];
  /** Adds a column for `accessorKey` and returns its id. */
  addColumn: (accessorKey: string, rows: Row[]) => string;
  updateColumn: (id: string, patch: Partial<Omit<ColumnConfig, "id">>) => void;
  removeColumn: (id: string) => void;
  moveColumn: (id: string, direction: -1 | 1) => void;
  generateFromRows: (rows: Row[]) => void;
};

export const useColumnsStore = create<ColumnsStore>()((set) => ({
  columns: createColumnsFromRows(SAMPLE_DATASETS.orders.rows),

  addColumn: (accessorKey, rows) => {
    const column = createColumn(accessorKey, rows);
    set((state) => ({ columns: [...state.columns, column] }));
    return column.id;
  },

  updateColumn: (id, patch) =>
    set((state) => ({
      columns: state.columns.map((column) => (column.id === id ? { ...column, ...patch } : column)),
    })),

  removeColumn: (id) =>
    set((state) => ({ columns: state.columns.filter((column) => column.id !== id) })),

  moveColumn: (id, direction) =>
    set((state) => {
      const from = state.columns.findIndex((column) => column.id === id);
      const to = from + direction;
      if (from === -1 || to < 0 || to >= state.columns.length) return state;

      const columns = [...state.columns];
      [columns[from], columns[to]] = [columns[to], columns[from]];
      return { columns };
    }),

  generateFromRows: (rows) => set({ columns: createColumnsFromRows(rows) }),
}));
