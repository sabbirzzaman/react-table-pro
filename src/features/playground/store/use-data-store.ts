import { create } from "zustand";
import { persist } from "zustand/middleware";

import { SAMPLE_DATASETS } from "../data/samples";
import { findRowsPath, getByPath, getLeafPaths, isRowArray } from "../lib/object-paths";
import type { DataSource, Row, SampleDatasetId } from "../types";
import { STORAGE_PREFIX, safeStorage } from "./persist";
import { useColumnsStore } from "./use-columns-store";

/** Saved rows are capped so a big API response can't fill up localStorage. */
const SAVED_ROW_LIMIT = 500;

type SavedData = { source: DataSource; rows?: Row[] };

type RequestStatus =
  { state: "idle" | "loading" | "success" } | { state: "error"; message: string };

type DataStore = {
  source: DataSource;
  rows: Row[];
  /** Every leaf path in `rows` — the options for a column's data key. */
  keys: string[];
  apiStatus: RequestStatus;
  loadSample: (datasetId: SampleDatasetId) => void;
  fetchFromApi: (url: string, dataPath: string) => Promise<void>;
  /** Parses pasted JSON. Returns an error message, or null on success. */
  importJson: (text: string) => string | null;
};

/** Pulls the rows out of a parsed response, auto-detecting the path when none is given. */
function extractRows(payload: unknown, dataPath: string) {
  const path = dataPath.trim() || findRowsPath(payload);
  if (path === null) return null;

  const rows = getByPath(payload, path);
  return isRowArray(rows) ? { rows, path } : null;
}

const initialRows = SAMPLE_DATASETS.orders.rows;

export const useDataStore = create<DataStore>()(
  persist(
    (set) => {
      const setRows = (rows: Row[], source: DataSource) => {
        set({ rows, source, keys: getLeafPaths(rows) });
        useColumnsStore.getState().generateFromRows(rows);
      };

      return {
        source: { type: "sample", datasetId: "orders" },
        rows: initialRows,
        keys: getLeafPaths(initialRows),
        apiStatus: { state: "idle" },

        loadSample: (datasetId) =>
          setRows(SAMPLE_DATASETS[datasetId].rows, { type: "sample", datasetId }),

        fetchFromApi: async (url, dataPath) => {
          set({ apiStatus: { state: "loading" } });

          const fail = (message: string): void => {
            set({ apiStatus: { state: "error", message } });
          };

          let payload: unknown;
          try {
            const response = await fetch(url, { headers: { Accept: "application/json" } });
            if (!response.ok) return fail(`Request failed with status ${response.status}.`);
            payload = await response.json();
          } catch (error) {
            return fail(
              error instanceof SyntaxError
                ? "The response is not valid JSON."
                : "Couldn't reach the API. Check the URL and make sure it allows browser requests (CORS).",
            );
          }

          const result = extractRows(payload, dataPath);
          if (!result) {
            return fail(
              dataPath
                ? `No array of objects found at "${dataPath}".`
                : "Couldn't find an array of objects in the response. Set the data path.",
            );
          }

          setRows(result.rows, { type: "api", url, dataPath: result.path });
          set({ apiStatus: { state: "success" } });
        },

        importJson: (text) => {
          let payload: unknown;
          try {
            payload = JSON.parse(text);
          } catch {
            return "That isn't valid JSON. Check for trailing commas or unquoted keys.";
          }

          const result = extractRows(payload, "");
          if (!result) return 'Paste an array of objects, e.g. [{ "name": "Ada" }].';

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
