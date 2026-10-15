"use client";

import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type SegmentedControlProps<TValue extends string> = {
  label: string;
  value: TValue;
  onChange: (value: TValue) => void;
  options: { value: TValue; label: string }[];
};

export function SegmentedControl<TValue extends string>({
  label,
  value,
  onChange,
  options,
}: SegmentedControlProps<TValue>) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={value}
        // Radix emits "" when the active item is clicked again — ignore it.
        onValueChange={(next) => next && onChange(next as TValue)}
        className="w-full"
        aria-label={label}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className="flex-1">
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
