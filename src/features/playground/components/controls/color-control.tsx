"use client";

import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { type ReactNode, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  /** Shown while the value is "" (e.g. "Same as border"). */
  emptyLabel?: string;
  /** Color the swatch shows while the value is "" — the color actually in effect. */
  fallback?: string;
};

/** Stacks color controls so neighbors share one outline. */
export function ColorList({ children }: { children: ReactNode }) {
  return <div className="-space-y-0.5">{children}</div>;
}

/** One row per color. Opening it shows the swatches, the picker and the hex field. */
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
  const [open, setOpen] = useState(false);
  // While typing, show the draft; otherwise always mirror the store value.
  const [draft, setDraft] = useState<string | null>(null);
  const isEmpty = value === "";
  const swatchColor = isEmpty ? fallback : value;

  return (
    <div className="border-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-full items-center gap-2.5 px-2 text-left text-sm focus-ring hover:bg-accent focus-visible:z-10 touch:h-11"
      >
        <span
          className={cn(
            "size-5 shrink-0 border-2",
            // Diagonal strike-through reads as "no color set".
            !swatchColor &&
              "bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),var(--color-destructive)_50%,transparent_calc(50%+1px))]",
            isEmpty && swatchColor && "border-dashed",
          )}
          style={swatchColor ? { backgroundColor: swatchColor } : undefined}
        />
        <span className="truncate font-medium">{label}</span>
        <span
          className={cn(
            // Makes room for a long label first.
            "ml-auto shrink-999 truncate text-xs text-muted-foreground",
            !isEmpty && "font-mono uppercase",
          )}
        >
          {value || emptyLabel}
        </span>
        <CaretDownIcon
          size={12}
          weight="bold"
          aria-hidden
          className={cn("shrink-0", open && "rotate-180")}
        />
      </button>

      {open && (
        <div id={id} className="@container space-y-3 border-t-2 p-2">
          {presets.length > 0 && (
            <div className="grid grid-cols-8 pt-0.5 pl-0.5 touch:grid-cols-4 touch:@min-[20rem]:grid-cols-8">
              {presets.map((preset) => {
                const isActive = preset.toLowerCase() === value.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    title={preset}
                    onClick={() => onChange(preset)}
                    style={{ backgroundColor: preset }}
                    aria-pressed={isActive}
                    // Joined like a printer's color bar: neighbors share one outline.
                    className="-mt-0.5 -ml-0.5 flex h-8 items-center justify-center border-2 focus-ring hover:z-1 hover:border-primary hover:shadow-[inset_0_0_0_2px_var(--background)] focus-visible:z-10 touch:h-11"
                  >
                    <span className="sr-only">Use {preset}</span>
                    {isActive && (
                      <span className="flex size-4 items-center justify-center bg-primary text-primary-foreground">
                        <CheckIcon size={12} weight="bold" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            <label
              className="relative flex h-9 shrink-0 cursor-pointer items-center border-2 px-2.5 text-xs font-semibold outline-offset-2 outline-ring hover:bg-accent has-focus-visible:outline-2 touch:h-11"
              title="Open the color picker"
            >
              Pick
              <span className="sr-only"> {label.toLowerCase()}</span>
              <input
                type="color"
                value={swatchColor || "#000000"}
                onChange={(event) => onChange(event.target.value)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </label>
            <Input
              aria-label={`${label} hex code`}
              value={draft ?? value}
              placeholder="#RRGGBB"
              spellCheck={false}
              className="min-w-0 font-mono uppercase"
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
              <Button variant="ghost" size="sm" onClick={() => onChange("")}>
                Clear
                <span className="sr-only"> {label.toLowerCase()}</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
