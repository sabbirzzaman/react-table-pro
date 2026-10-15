"use client";

import { BookOpenTextIcon, TableIcon } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { readableTextColor } from "@/components/data-table";

import { useRestoreSavedBuilder } from "../hooks/use-restore-saved-builder";
import { useSyncTableColorsWithTheme } from "../hooks/use-theme-mode";
import { useAppearanceStore } from "../store/use-appearance-store";
import { ExportDialog } from "./export/export-dialog";
import { PreviewPanel } from "./preview-panel";
import { ProjectMenu } from "./project-menu";
import { Sidebar } from "./sidebar/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function Playground() {
  const primaryColor = useAppearanceStore((state) => state.appearance.primaryColor);
  useRestoreSavedBuilder();
  useSyncTableColorsWithTheme();

  // Re-theme the playground's own controls (sliders, switches) with the chosen color.
  const themeVars = {
    "--primary": primaryColor,
    "--primary-foreground": readableTextColor(primaryColor),
    "--ring": `color-mix(in oklab, ${primaryColor} 60%, transparent)`,
  } as CSSProperties;

  return (
    <div style={themeVars} className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <TableIcon size={18} weight="bold" />
        </span>
        <div className="leading-tight">
          <h1 className="text-sm font-semibold">React Table Pro</h1>
          <p className="text-xs text-muted-foreground">Design your data table, copy the code.</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link href="/docs">
              <BookOpenTextIcon data-icon="inline-start" />
              Docs
            </Link>
          </Button>
          <ThemeToggle />
          <ProjectMenu />
          <ExportDialog />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="relative shrink-0 border-b lg:w-80 lg:overflow-y-auto lg:border-r lg:border-b-0">
          <Sidebar />
        </aside>
        <main className="relative min-w-0 flex-1 lg:overflow-y-auto">
          <PreviewPanel />
        </main>
      </div>
    </div>
  );
}
