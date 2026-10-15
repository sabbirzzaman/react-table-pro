import { create } from "zustand";

import { type TableAppearance, defaultAppearance } from "@/components/data-table";

type AppearanceStore = {
  appearance: TableAppearance;
  setAppearance: <K extends keyof TableAppearance>(key: K, value: TableAppearance[K]) => void;
  reset: () => void;
};

export const useAppearanceStore = create<AppearanceStore>()((set) => ({
  appearance: defaultAppearance,
  setAppearance: (key, value) =>
    set((state) => ({ appearance: { ...state.appearance, [key]: value } })),
  reset: () => set({ appearance: defaultAppearance }),
}));
