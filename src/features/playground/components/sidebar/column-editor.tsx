"use client";

import { TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon } from "@phosphor-icons/react";
import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  FONT_OPTIONS,
  FONT_SIZE_RANGE,
  FONT_WEIGHTS,
  PRIMARY_PRESETS,
  PIN_OPTIONS,
  PIN_WIDTH_RANGE,
} from "../../config";
import { humanize, previewValue } from "../../lib/format-value";
import { getSampleValue } from "../../lib/object-paths";
import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import type { ColumnAlign, ColumnConfig, FontId } from "../../types";
import { ColorControl } from "../controls/color-control";
import { SelectControl } from "../controls/select-control";
import { SliderControl } from "../controls/slider-control";
import { SegmentedControl } from "../controls/segmented-control";
import { SwitchControl } from "../controls/switch-control";

const ALIGN_OPTIONS = [
  { value: "left", label: "Left", icon: TextAlignLeftIcon },
  { value: "center", label: "Center", icon: TextAlignCenterIcon },
  { value: "right", label: "Right", icon: TextAlignRightIcon },
] as const;

const TEXT_COLOR_PRESETS = ["#0a0a0a", "#525252", "#a3a3a3", ...PRIMARY_PRESETS.slice(0, 6)];

export function ColumnEditor({ column }: { column: ColumnConfig }) {
  const rows = useDataStore((state) => state.rows);
  const keys = useDataStore((state) => state.keys);
  const updateColumn = useColumnsStore((state) => state.updateColumn);
  const headerId = useId();

  const update = (patch: Partial<ColumnConfig>) => updateColumn(column.id, patch);

  // Keep the current key selectable even if it's missing from the loaded data.
  const keyOptions = (keys.includes(column.accessorKey) ? keys : [column.accessorKey, ...keys]).map(
    (key) => ({ value: key, label: key, hint: previewValue(getSampleValue(rows, key), 18) }),
  );

  return (
    <div className="space-y-5 border-t bg-muted/30 px-4 py-4">
      <div className="space-y-2">
        <Label htmlFor={headerId}>Header</Label>
        <Input
          id={headerId}
          value={column.header}
          onChange={(event) => update({ header: event.target.value })}
        />
      </div>

      <SelectControl
        label="Data key"
        value={column.accessorKey}
        options={keyOptions}
        onChange={(accessorKey) =>
          update({
            accessorKey,
            // Follow the key with the header unless the user renamed it.
            ...(column.header === humanize(column.accessorKey) && {
              header: humanize(accessorKey),
            }),
          })
        }
      />

      <div className="space-y-2">
        <Label>Alignment</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={column.align}
          onValueChange={(align) => align && update({ align: align as ColumnAlign })}
          className="w-full"
        >
          {ALIGN_OPTIONS.map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem key={value} value={value} aria-label={label} className="flex-1">
              <Icon />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <SwitchControl
        label="Sortable"
        description="Click the header to sort by this column"
        checked={column.sortable}
        onChange={(sortable) => update({ sortable })}
      />

      <div className="space-y-5 border-t pt-4">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Pinning
        </p>
        <SegmentedControl
          label="Pin column"
          value={column.pin}
          onChange={(pin) => update({ pin })}
          options={PIN_OPTIONS}
        />
        {column.pin !== "none" ? (
          <SliderControl
            label="Pinned width"
            value={column.width}
            onChange={(width) => update({ width })}
            {...PIN_WIDTH_RANGE}
          />
        ) : (
          <p className="text-xs text-muted-foreground">
            Pinned columns stay visible while the table scrolls sideways. Try the Mobile preview.
          </p>
        )}
      </div>

      <div className="space-y-5 border-t pt-4">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Cell text
        </p>

        <SelectControl
          label="Font"
          value={column.fontFamily}
          onChange={(fontFamily) => update({ fontFamily: fontFamily as FontId })}
          options={FONT_OPTIONS.map((font) => ({
            value: font.id,
            label: font.label,
            style: { fontFamily: font.css },
          }))}
        />

        <SliderControl
          label="Font size"
          value={column.fontSize}
          onChange={(fontSize) => update({ fontSize })}
          {...FONT_SIZE_RANGE}
        />

        <SelectControl
          label="Font weight"
          value={String(column.fontWeight)}
          onChange={(weight) => update({ fontWeight: Number(weight) })}
          options={FONT_WEIGHTS.map((weight) => ({
            value: String(weight.value),
            label: weight.label,
            hint: String(weight.value),
            style: { fontWeight: weight.value },
          }))}
        />

        <ColorControl
          label="Text color"
          value={column.textColor}
          onChange={(textColor) => update({ textColor })}
          presets={TEXT_COLOR_PRESETS}
          clearable
        />
      </div>
    </div>
  );
}
