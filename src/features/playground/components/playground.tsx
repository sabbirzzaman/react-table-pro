"use client";

import { BookOpenTextIcon, TableIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { useRestoreSavedBuilder } from "../hooks/use-restore-saved-builder";
import { useSyncTableColorsWithTheme } from "../hooks/use-theme-mode";
import { ExportDialog } from "./export/export-dialog";
import { PreviewPanel } from "./preview-panel";
import { ProjectMenu } from "./project-menu";
import { Sidebar } from "./sidebar/sidebar";
import { UndoMessage } from "./undo-message";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function Playground() {
  useRestoreSavedBuilder();
  useSyncTableColorsWithTheme();

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b-2 px-4 sm:px-5">
        <span className="hidden size-9 shrink-0 items-center justify-center bg-primary text-primary-foreground sm:flex">
          <TableIcon size={20} weight="bold" />
        </span>
        <h1 className="truncate type-display max-[22rem]:text-sm sm:text-xl">React Table Pro</h1>
        <p className="hidden text-sm text-muted-foreground lg:block">
          Design your data table, copy the code
        </p>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* On phones, Docs and the theme move into the project menu. */}
          <div className="hidden items-center gap-2 sm:flex">
            <Button asChild variant="ghost">
              <Link href="/docs">
                <BookOpenTextIcon data-icon="inline-start" />
                Docs
              </Link>
            </Button>
            <ThemeToggle />
          </div>
          <ProjectMenu />
          <ExportDialog />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <Sidebar />
        <div className="relative min-h-0 min-w-0 flex-1">
          <main className="relative h-full overflow-y-auto">
            <PreviewPanel />
          </main>
          <UndoMessage />
        </div>
      </div>
    </div>
  );
}
