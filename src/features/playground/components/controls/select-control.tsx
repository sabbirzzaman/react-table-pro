"use client";

import { type CSSProperties, type ReactNode, useId } from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SelectOption = {
  value: string;
  label: ReactNode;
  /** Muted text shown after the label (e.g. a sample value). */
  hint?: string;
  style?: CSSProperties;
};

type SelectControlProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  description?: ReactNode;
};

export function SelectControl({
  label,
  value,
  onChange,
  options,
  placeholder,
  description,
}: SelectControlProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id={id}
          className="w-full"
          aria-describedby={description ? `${id}-description` : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-72">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} style={option.style}>
              <span className="truncate">{option.label}</span>
              {option.hint && (
                <span className="ml-auto truncate pl-3 text-xs text-muted-foreground">
                  {option.hint}
                </span>
              )}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && (
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
