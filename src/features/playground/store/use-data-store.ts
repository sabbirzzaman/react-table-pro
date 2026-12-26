import { create } from "zustand";
import { persist } from "zustand/middleware";

import { SAMPLE_DATASETS } from "../data/samples";
import { fetchRows, parseRows } from "../lib/load-rows";
import { getLeafPaths } from "../lib/object-paths";
import type { DataSource, LoadError, Row, SampleDatasetId } from "../types";
import { STORAGE_PREFIX, safeStorage } from "./persist";
import { registerUndo, withUndo } from "./undo";
import { useColumnsStore } from "./use-columns-store";

/** Saved rows are capped so a big API response can't fill up localStorage. */
const SAVED_ROW_LIMIT = 500;

type SavedData = { source: DataSource; rows?: Row[] };

type RequestStatus = { state: "idle" | "loading" } | { state: "error"; error: LoadError };

type DataStore = {
  source: DataSource;
  rows: Row[];
  /** Every leaf path in `rows` — the options for a column's data key. */
  keys: string[];
  apiStatus: RequestStatus;
  loadSample: (datasetId: SampleDatasetId) => void;
  fetchFromApi: (url: string, dataPath: string) => Promise<void>;
  /** Whether the loaded API sends one page at a time, and where its total is. null = it doesn't. */
  setPaging: (paging: { totalPath: string } | null) => void;
  /** Parses pasted JSON. Returns what went wrong, or null on success. */
  importJson: (text: string) => LoadError | null;
};

/** Short name of where the rows came from, e.g. "Orders sample" or "api.example.com". */
export function describeSource(source: DataSource): string {
  if (source.type === "sample") return `${SAMPLE_DATASETS[source.datasetId].label} sample`;
  return source.type === "api" ? new URL(source.url).host : "pasted JSON";
}

const initialRows = SAMPLE_DATASETS.orders.rows;

export const useDataStore = create<DataStore>()(
  persist(
    (set, get) => {
      // Goes up with every load, so a slow API answer can't replace data loaded after it.
      let latestLoad = 0;

      const setRows = (rows: Row[], source: DataSource) => {
        latestLoad++;
        withUndo(`Loaded ${describeSource(source)}`, () => {
          set({ rows, source, keys: getLeafPaths(rows), apiStatus: { state: "idle" } });
          useColumnsStore.getState().generateFromRows(rows);
        });
      };

      return {
        source: { type: "sample", datasetId: "orders" },
        rows: initialRows,
        keys: getLeafPaths(initialRows),
        apiStatus: { state: "idle" },

        loadSample: (datasetId) =>
          setRows(SAMPLE_DATASETS[datasetId].rows, { type: "sample", datasetId }),

        fetchFromApi: async (url, dataPath) => {
          const load = ++latestLoad;
          set({ apiStatus: { state: "loading" } });

          const result = await fetchRows(url, dataPath);
          if (load !== latestLoad) return;
          if ("error" in result) {
            set({ apiStatus: { state: "error", error: result.error } });
            return;
          }
          const hasDottedKey = result.keys.some((key) => key.includes("."));
          // Loading the same address again keeps what was said about its pages.
          const { source } = get();
          const paging = source.type === "api" && source.url === url ? source.paging : undefined;
          setRows(result.rows, {
            type: "api",
            url,
            dataPath: result.path,
            ...(hasDottedKey && { dataKeys: result.keys }),
            ...(result.totals.length > 0 && { totals: result.totals }),
            ...(paging && { paging }),
          });
        },

        setPaging: (paging) =>
          set(({ source }) =>
            source.type === "api" ? { source: { ...source, paging: paging ?? undefined } } : {},
          ),

        importJson: (text) => {
          const result = parseRows(text);
          if ("error" in result) return result.error;

          setRows(result.rows, { type: "json", dataPath: result.path });
          return null;
        },
      };
    },
    {
      name: `${STORAGE_PREFIX}:data`,
      version: 1,
      storage: safeStorage,
      skipHydration: true,
      // Samples ship with the app, so only their id is saved; other sources save their rows.
      partialize: (state): SavedData => ({
        source: state.source,
        rows: state.source.type === "sample" ? undefined : state.rows.slice(0, SAVED_ROW_LIMIT),
      }),
      merge: (saved, current) => {
        const { source, rows: savedRows } = (saved ?? {}) as Partial<SavedData>;
        if (!source) return current;

        const rows = source.type === "sample" ? SAMPLE_DATASETS[source.datasetId]?.rows : savedRows;
        if (!rows) return current;

        // Columns are restored by their own store, so don't regenerate them here.
        return { ...current, source, rows, keys: getLeafPaths(rows) };
      },
    },
  ),
);

registerUndo(useDataStore, ({ source, rows, keys }) => ({ source, rows, keys }));
