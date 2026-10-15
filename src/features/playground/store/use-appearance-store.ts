import { create } from "zustand";
import { persist } from "zustand/middleware";

import { type TableAppearance, defaultAppearance } from "@/components/data-table";

import { TABLE_COLOR_KEYS, TABLE_COLOR_PRESETS, type ThemeMode } from "../config";
import { STORAGE_PREFIX, safeStorage } from "./persist";

type AppearanceStore = {
  appearance: TableAppearance;
  setAppearance: <K extends keyof TableAppearance>(key: K, value: TableAppearance[K]) => void;
  /** Back to defaults, with table colors for the given dashboard theme. */
  reset: (mode: ThemeMode) => void;
  applyColorPreset: (mode: ThemeMode) => void;
  /**
   * Called when the dashboard theme changes: swaps to the matching color preset,
   * but only while the colors are still the other preset — custom colors are kept.
   */
  syncColorsWithTheme: (mode: ThemeMode) => void;
};

const otherMode = (mode: ThemeMode): ThemeMode => (mode === "dark" ? "light" : "dark");

export const matchesColorPreset = (appearance: TableAppearance, mode: ThemeMode) =>
  TABLE_COLOR_KEYS.every((key) => appearance[key] === TABLE_COLOR_PRESETS[mode][key]);

export const useAppearanceStore = create<AppearanceStore>()(
  persist(
    (set, get) => ({
      appearance: defaultAppearance,

      setAppearance: (key, value) =>
        set((state) => ({ appearance: { ...state.appearance, [key]: value } })),

      reset: (mode) => set({ appearance: { ...defaultAppearance, ...TABLE_COLOR_PRESETS[mode] } }),

      applyColorPreset: (mode) =>
        set((state) => ({ appearance: { ...state.appearance, ...TABLE_COLOR_PRESETS[mode] } })),

      syncColorsWithTheme: (mode) => {
        if (matchesColorPreset(get().appearance, otherMode(mode))) get().applyColorPreset(mode);
      },
    }),
    {
      name: `${STORAGE_PREFIX}:appearance`,
      version: 1,
      storage: safeStorage,
      // Restored in the browser after the first render (see useRestoreSavedBuilder).
      skipHydration: true,
      partialize: (state) => ({ appearance: state.appearance }),
      // Options added since the save get their defaults.
      merge: (saved, current) => ({
        ...current,
        appearance: {
          ...defaultAppearance,
          ...(saved as Partial<Pick<AppearanceStore, "appearance">>)?.appearance,
        },
      }),
    },
  ),
);

/**
 * `{ value, onChange }` for one appearance key — spread it straight into a control:
 * `<ColorControl label="Border" {...useAppearanceField("borderColor")} />`
 */
export function useAppearanceField<K extends keyof TableAppearance>(key: K) {
  const value = useAppearanceStore((state) => state.appearance[key]);
  const setAppearance = useAppearanceStore((state) => state.setAppearance);
  return { value, onChange: (next: TableAppearance[K]) => setAppearance(key, next) };
}
