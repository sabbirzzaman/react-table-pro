import { create } from "zustand";
import { persist } from "zustand/middleware";

import { type TableAppearance, defaultAppearance, isDarkColor } from "@/components/data-table";

import {
  TABLE_COLOR_KEYS,
  TABLE_COLOR_PRESETS,
  TABLE_THEMES,
  type TableColors,
  type TableTheme,
  type ThemeMode,
} from "../config";
import { STORAGE_PREFIX, safeStorage } from "./persist";
import { registerUndo, withUndo } from "./undo";

type AppearanceStore = {
  appearance: TableAppearance;
  /** Light table in a light builder, dark in a dark one. Ends once the user picks a table theme. */
  followsBuilder: boolean;
  setAppearance: <K extends keyof TableAppearance>(key: K, value: TableAppearance[K]) => void;
  /** Back to defaults, with table colors for the given dashboard theme. */
  reset: (mode: ThemeMode) => void;
  /** Sets the theme's colors. A primary color the user picked themselves is kept. */
  applyTheme: (theme: TableTheme) => void;
  /**
   * Called on load and when the builder's theme changes: swaps to the matching color
   * preset, unless the user picked a table theme or changed a color.
   */
  syncColorsWithTheme: (mode: ThemeMode) => void;
};

const otherMode = (mode: ThemeMode): ThemeMode => (mode === "dark" ? "light" : "dark");

export const matchesColors = (appearance: TableAppearance, colors: TableColors) =>
  TABLE_COLOR_KEYS.every((key) => appearance[key] === colors[key]);

const isThemePrimary = (color: string) =>
  TABLE_THEMES.some((theme) => theme.primaryColor === color);

export const useAppearanceStore = create<AppearanceStore>()(
  persist(
    (set, get) => ({
      appearance: defaultAppearance,
      followsBuilder: true,

      setAppearance: (key, value) =>
        set((state) => ({ appearance: { ...state.appearance, [key]: value } })),

      reset: (mode) =>
        withUndo("Style and footer reset", () =>
          set({
            appearance: { ...defaultAppearance, ...TABLE_COLOR_PRESETS[mode] },
            followsBuilder: true,
          }),
        ),

      applyTheme: ({ colors, primaryColor }) =>
        set(({ appearance }) => ({
          followsBuilder: false,
          appearance: {
            ...appearance,
            ...colors,
            ...(isThemePrimary(appearance.primaryColor) && { primaryColor }),
          },
        })),

      syncColorsWithTheme: (mode) => {
        const { appearance, followsBuilder } = get();
        if (followsBuilder && matchesColors(appearance, TABLE_COLOR_PRESETS[otherMode(mode)])) {
          set({ appearance: { ...appearance, ...TABLE_COLOR_PRESETS[mode] } });
        }
      },
    }),
    {
      name: `${STORAGE_PREFIX}:appearance`,
      version: 1,
      storage: safeStorage,
      // Restored in the browser after the first render (see useRestoreSavedBuilder).
      skipHydration: true,
      partialize: ({ appearance, followsBuilder }) => ({ appearance, followsBuilder }),
      // Options added since the save get their defaults.
      merge: (saved, current) => {
        const { appearance, followsBuilder = true } = (saved ?? {}) as Partial<AppearanceStore>;
        return { ...current, appearance: { ...defaultAppearance, ...appearance }, followsBuilder };
      },
    },
  ),
);

registerUndo(useAppearanceStore, ({ appearance, followsBuilder }) => ({
  appearance,
  followsBuilder,
}));

/**
 * `{ value, onChange }` for one appearance key — spread it straight into a control:
 * `<ColorControl label="Border" {...useAppearanceField("borderColor")} />`
 */
export function useAppearanceField<K extends keyof TableAppearance>(key: K) {
  const value = useAppearanceStore((state) => state.appearance[key]);
  const setAppearance = useAppearanceStore((state) => state.setAppearance);
  return { value, onChange: (next: TableAppearance[K]) => setAppearance(key, next) };
}

/** Which set of swatches suits the table: by its own background, not the app's theme. */
export const useSwatchMode = (): ThemeMode =>
  useAppearanceStore((state) => (isDarkColor(state.appearance.backgroundColor) ? "dark" : "light"));
