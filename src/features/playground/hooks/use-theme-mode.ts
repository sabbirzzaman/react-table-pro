"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

import { useMounted } from "@/hooks/use-mounted";

import type { ThemeMode } from "../config";
import { useAppearanceStore } from "../store/use-appearance-store";

/** The dashboard's resolved theme, or `null` until known on the client. */
export function useThemeMode(): ThemeMode | null {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  if (!mounted) return null;
  return resolvedTheme === "dark" ? "dark" : "light";
}

/** Keeps untouched table colors in step with the dashboard theme. */
export function useSyncTableColorsWithTheme() {
  const mode = useThemeMode();
  const syncColorsWithTheme = useAppearanceStore((state) => state.syncColorsWithTheme);

  useEffect(() => {
    if (mode) syncColorsWithTheme(mode);
  }, [mode, syncColorsWithTheme]);
}
