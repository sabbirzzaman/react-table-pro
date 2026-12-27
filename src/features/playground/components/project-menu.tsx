"use client";

import {
  ArrowCounterClockwiseIcon,
  BookOpenTextIcon,
  DotsThreeIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import Link from "next/link";

import { ThemeMenuItems } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useThemeMode } from "../hooks/use-theme-mode";
import { useAppearanceStore } from "../store/use-appearance-store";
import { withUndo } from "../store/undo";
import { useDataStore } from "../store/use-data-store";
import { resetExportChoices } from "../store/use-export-store";

export function ProjectMenu() {
  const mode = useThemeMode();
  const resetAppearance = useAppearanceStore((state) => state.reset);
  const loadSample = useDataStore((state) => state.loadSample);

  const startOver = () =>
    withUndo("Started over", () => {
      resetAppearance(mode ?? "light");
      loadSample("orders"); // also regenerates the columns
      resetExportChoices();
    });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="More options">
          <DotsThreeIcon weight="bold" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* Phones have no room for these in the header. */}
        <div className="sm:hidden">
          <DropdownMenuItem asChild>
            <Link href="/docs">
              <BookOpenTextIcon />
              Docs
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <ThemeMenuItems />
          <DropdownMenuSeparator />
        </div>
        <DropdownMenuLabel className="flex items-center gap-2 font-normal text-muted-foreground">
          <FloppyDiskIcon />
          Saved in this browser
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={startOver}>
          <ArrowCounterClockwiseIcon />
          Start over
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
