"use client";

import { BADGE_COLOR_LIMIT, BADGE_COLOR_PRESETS } from "../../config";
import { ColorControl, ColorList } from "./color-control";

type BadgeColorsControlProps = {
  /** The values in the data. */
  values: string[];
  colors: Record<string, string>;
  onColorsChange: (colors: Record<string, string>) => void;
  /** For every value without a color of its own. */
  otherColor: string;
  onOtherColorChange: (color: string) => void;
};

/** A color for each value of a column, and one for all others. */
export function BadgeColorsControl({
  values,
  colors,
  onColorsChange,
  otherColor,
  onOtherColorChange,
}: BadgeColorsControlProps) {
  // A value with a color is always there, so the color can be taken away again.
  const listed = [...new Set([...values.slice(0, BADGE_COLOR_LIMIT), ...Object.keys(colors)])];

  const change = (value: string, color: string) => {
    const { [value]: _, ...others } = colors;
    onColorsChange(color ? { ...others, [value]: color } : others);
  };

  return (
    <div role="group" aria-label="Badge colors" className="space-y-2">
      <p className="text-sm font-medium" aria-hidden>
        Badge colors
      </p>
      <ColorList>
        {listed.map((value) => (
          <ColorControl
            key={value}
            label={value}
            value={Object.hasOwn(colors, value) ? colors[value] : ""}
            onChange={(color) => change(value, color)}
            presets={BADGE_COLOR_PRESETS}
            clearable
            emptyLabel="Like others"
            fallback={otherColor}
          />
        ))}
        <ColorControl
          label="All others"
          value={otherColor}
          onChange={onOtherColorChange}
          presets={BADGE_COLOR_PRESETS}
        />
      </ColorList>
      {values.length > BADGE_COLOR_LIMIT && (
        <p className="text-xs text-muted-foreground">
          Shows the first {BADGE_COLOR_LIMIT} of {values.length} values. You can color the rest in
          the exported code.
        </p>
      )}
    </div>
  );
}
