import { create } from "zustand";
import { persist } from "zustand/middleware";

import { STORAGE_PREFIX, safeStorage } from "./persist";
import { registerUndo } from "./undo";

type ExportStore = {
  /** Export the hook that keeps the page, sorting and search in the link. */
  urlState: boolean;
};

/** Choices about the exported code that don't change how the table looks. */
export const useExportStore = create<ExportStore>()(
  persist((): ExportStore => ({ urlState: false }), {
    name: `${STORAGE_PREFIX}:export`,
    version: 1,
    storage: safeStorage,
    // Restored in the browser after the first render (see useRestoreSavedBuilder).
    skipHydration: true,
  }),
);

registerUndo(useExportStore, ({ urlState }) => ({ urlState }));

export const setUrlState = (urlState: boolean) => useExportStore.setState({ urlState });
