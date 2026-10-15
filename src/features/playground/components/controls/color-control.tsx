"use client";

import { CheckIcon, XIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

type ColorControlProps = {
  label: string;
  /** Hex color. With `clearable`, "" means "use the default". */
  value: string;
  onChange: (value: string) => void;
  presets?: string[];
  /** Adds a reset button that sets the value back to "". */
  clearable?: boolean;
  /** Placeholder shown while the value is "" (e.g. "Same as border"). */
  emptyLabel?: string;
  /** Color the swatch shows while the value is "" — the color actually in effect. */
  fallback?: string;
};

export function ColorControl({
  label,
  value,
  onChange,
  presets = [],
  clearable = false,
  emptyLabel = "Default",
  fallback,
}: ColorControlProps) {
  const id = useId();
  // While typing, show the draft; otherwise always mirror the store value.
  const [draft, setDraft] = useState<string | null>(null);
  const isEmpty = value === "";
  const swatchColor = isEmpty ? fallback : value;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      <div className="flex items-center gap-2">
        <label
          className={cn(
            "relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-md border shadow-xs",
            // Diagonal strike-through reads as "no color set".
            !swatchColor &&
              "bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),var(--color-destructive)_50%,transparent_calc(50%+1px))]",
            isEmpty && swatchColor && "border-dashed",
          )}
          style={swatchColor ? { backgroundColor: swatchColor } : undefined}
        >
          <span className="sr-only">Pick {label.toLowerCase()}</span>
          <input
            type="color"
            value={swatchColor || "#000000"}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <Input
          id={id}
          value={draft ?? value}
          placeholder={emptyLabel}
          spellCheck={false}
          className="font-mono uppercase placeholder:normal-case"
          onFocus={() => setDraft(value)}
          onBlur={() => setDraft(null)}
          onChange={(event) => {
            const raw = event.target.value;
            const next = raw && !raw.startsWith("#") ? `#${raw}` : raw;
            setDraft(next);
            if (HEX_PATTERN.test(next)) onChange(next.toLowerCase());
            else if (clearable && next === "") onChange("");
          }}
        />
        {clearable && !isEmpty && (
          <Button variant="ghost" size="icon" onClick={() => onChange("")} title="Reset to default">
            <XIcon />
            <span className="sr-only">Reset {label.toLowerCase()}</span>
          </Button>
        )}
      </div>

      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const isActive = preset.toLowerCase() === value.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                title={preset}
                onClick={() => onChange(preset)}
                style={{ backgroundColor: preset }}
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border border-black/10 transition-transform hover:scale-110",
                  isActive && "ring-2 ring-ring ring-offset-2 ring-offset-background",
                )}
              >
                <span className="sr-only">Use {preset}</span>
                {isActive && (
                  <CheckIcon size={12} weight="bold" className="text-white mix-blend-difference" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
