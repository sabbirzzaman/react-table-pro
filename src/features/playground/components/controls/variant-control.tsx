"use client";

import type { TableVariant } from "@/components/data-table";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { VARIANT_OPTIONS } from "../../config";

type VariantControlProps = {
  value: TableVariant;
  onChange: (value: TableVariant) => void;
};

export function VariantControl({ value, onChange }: VariantControlProps) {
  return (
    <div className="space-y-2">
      <Label>Table type</Label>
      <ToggleGroup
        type="single"
        value={value}
        // Radix emits "" when the active item is clicked again — ignore it.
        onValueChange={(next) => next && onChange(next as TableVariant)}
        className="grid w-full grid-cols-3"
      >
        {VARIANT_OPTIONS.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            title={option.description}
            className="h-auto flex-col gap-2 rounded-lg border p-2 data-[state=on]:border-primary data-[state=on]:bg-primary/5 data-[state=on]:text-primary"
          >
            <VariantThumbnail variant={option.value} />
            <span className="text-xs font-medium">{option.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

/** Tiny drawing of each table type, built from divs. */
function VariantThumbnail({ variant }: { variant: TableVariant }) {
  return (
    <div className="w-full overflow-hidden rounded-sm border border-foreground/15 bg-background">
      <div className="h-2 bg-foreground/15" />
      {Array.from({ length: 4 }, (_, row) => (
        <div
          key={row}
          className={cn(
            "flex h-2",
            variant !== "striped" && "border-t border-foreground/10",
            variant === "striped" && row % 2 === 1 && "bg-foreground/10",
          )}
        >
          {Array.from({ length: 3 }, (_, cell) => (
            <div
              key={cell}
              className={cn(
                "flex-1",
                variant === "bordered" && "border-r border-foreground/10 last:border-r-0",
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
