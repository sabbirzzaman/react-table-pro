"use client";

import { autoTextColor } from "@/components/data-table";
import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

import { TABLE_THEMES, type TableTheme } from "../../config";
import { matchesColors, useAppearanceStore } from "../../store/use-appearance-store";

/** Ready-made table themes, each drawn as a tiny table in its own colors. */
export function ThemeControl() {
  const appearance = useAppearanceStore((state) => state.appearance);
  const applyTheme = useAppearanceStore((state) => state.applyTheme);

  return (
    <div role="group" aria-label="Table theme" className="grid grid-cols-3 gap-2">
      {TABLE_THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          onClick={() => applyTheme(theme)}
          aria-pressed={matchesColors(appearance, theme.colors)}
          className={cn(toggleVariants({ variant: "outline" }), "h-auto flex-col gap-1.5 p-1.5")}
        >
          <ThemeThumbnail theme={theme} />
          <span className="text-xs">{theme.label}</span>
        </button>
      ))}
    </div>
  );
}

function ThemeThumbnail({ theme: { colors, primaryColor } }: { theme: TableTheme }) {
  const text = colors.textColor || autoTextColor(colors.backgroundColor);
  const line = { borderColor: colors.borderColor };

  return (
    <span
      aria-hidden
      className="flex w-full flex-col border"
      style={{ ...line, backgroundColor: colors.backgroundColor }}
    >
      <span
        className="flex h-3 items-center border-b px-1"
        style={{ ...line, backgroundColor: colors.headerBackground }}
      >
        <span
          className="h-0.5 w-1/2 opacity-80"
          style={{ backgroundColor: colors.headerTextColor || text }}
        />
      </span>
      <span className="flex h-3 items-center border-b px-1" style={line}>
        <span className="h-0.5 w-3/4 opacity-70" style={{ backgroundColor: text }} />
      </span>
      <span className="flex h-3 items-center justify-between px-1">
        <span className="h-0.5 w-1/3 opacity-70" style={{ backgroundColor: text }} />
        <span className="size-1.5" style={{ backgroundColor: primaryColor }} />
      </span>
    </span>
  );
}
