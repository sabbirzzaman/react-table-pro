"use client";

import { ArrowCounterClockwiseIcon, DotsThreeIcon, FloppyDiskIcon } from "@phosphor-icons/react";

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
import { useDataStore } from "../store/use-data-store";

export function ProjectMenu() {
  const mode = useThemeMode();
  const resetAppearance = useAppearanceStore((state) => state.reset);
  const loadSample = useDataStore((state) => state.loadSample);

  // Living in a menu means it takes two clicks — enough of a guard against accidents.
  const startOver = () => {
    resetAppearance(mode ?? "light");
    loadSample("orders"); // also regenerates the columns
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Project options">
          <DotsThreeIcon weight="bold" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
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
