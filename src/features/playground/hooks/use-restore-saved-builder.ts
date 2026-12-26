"use client";

import { useEffect } from "react";

import { useAppearanceStore } from "../store/use-appearance-store";
import { useColumnsStore } from "../store/use-columns-store";
import { useDataStore } from "../store/use-data-store";
import { useExportStore } from "../store/use-export-store";

/**
 * Loads the builder saved in localStorage. Runs after the first render, so the server
 * HTML and the first client render match (no hydration mismatch); from then on every
 * change is saved automatically by the stores' `persist` middleware.
 */
export function useRestoreSavedBuilder() {
  useEffect(() => {
    void useAppearanceStore.persist.rehydrate();
    void useDataStore.persist.rehydrate();
    void useColumnsStore.persist.rehydrate();
    void useExportStore.persist.rehydrate();
  }, []);
}
