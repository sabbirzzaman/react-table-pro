import { create } from "zustand";
import { persist } from "zustand/middleware";

import { STORAGE_PREFIX, safeStorage } from "./persist";
import { registerUndo } from "./undo";

type ExportStore = {
  /** Export the hook that keeps the page, sorting, search and filters in the link. */
  urlState: boolean;
  /** Export the columns in a file of their own, for more than one table. */
  columnsFile: boolean;
};

const DEFAULTS: ExportStore = { urlState: false, columnsFile: false };

/** Choices about the exported code that don't change how the table looks. */
export const useExportStore = create<ExportStore>()(
  persist(() => DEFAULTS, {
    name: `${STORAGE_PREFIX}:export`,
    version: 1,
    storage: safeStorage,
    // Restored in the browser after the first render (see useRestoreSavedBuilder).
    skipHydration: true,
  }),
);

registerUndo(useExportStore, ({ urlState, columnsFile }) => ({ urlState, columnsFile }));

export const setExportChoices = (choices: Partial<ExportStore>) => useExportStore.setState(choices);

export const resetExportChoices = () => useExportStore.setState(DEFAULTS);
