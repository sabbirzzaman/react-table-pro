"use client";

import { TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon } from "@phosphor-icons/react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  FONT_OPTIONS,
  FONT_SIZE_RANGE,
  FONT_WEIGHTS,
  PRIMARY_PRESETS,
  PIN_OPTIONS,
  PIN_WIDTH_RANGE,
} from "../../config";
import { getFilterFit } from "../../lib/column-filters";
import { getColumnTitle } from "../../lib/columns";
import { getFormatReset } from "../../lib/format-fit";
import { humanize, previewValue } from "../../lib/format-value";
import { getSampleValue } from "../../lib/object-paths";
import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import {
  type ColumnTab,
  openColumnTab,
  openSettings,
  usePanelStore,
} from "../../store/use-panel-store";
import type { ColumnAlign, ColumnConfig, FontId } from "../../types";
import { ColorControl } from "../controls/color-control";
import { SelectControl } from "../controls/select-control";
import { SliderControl } from "../controls/slider-control";
import { SegmentedControl } from "../controls/segmented-control";
import { SwitchControl } from "../controls/switch-control";
import { FilterField } from "./filter-field";
import { FormatFields } from "./format-fields";

const ALIGN_OPTIONS = [
  { value: "left", label: "Left", icon: TextAlignLeftIcon },
  { value: "center", label: "Center", icon: TextAlignCenterIcon },
  { value: "right", label: "Right", icon: TextAlignRightIcon },
] as const;

const TEXT_COLOR_PRESETS = ["#0a0a0a", "#525252", "#a3a3a3", ...PRIMARY_PRESETS.slice(0, 5)];

const SECTIONS: { value: ColumnTab; label: string }[] = [
  { value: "content", label: "Content" },
  { value: "cell", label: "Cell" },
  { value: "pinning", label: "Pinning" },
];

const STYLE_LINKS = [
  { section: "style/header", label: "Style all headers" },
  { section: "style/rows", label: "Style all rows" },
] as const;

export function ColumnEditor({ column }: { column: ColumnConfig }) {
  const rows = useDataStore((state) => state.rows);
  const keys = useDataStore((state) => state.keys);
  const updateColumn = useColumnsStore((state) => state.updateColumn);
  const tab = usePanelStore((state) => state.columnTab);
  const headerId = useId();

  const update = (patch: Partial<ColumnConfig>) => updateColumn(column.id, patch);

  // Keep the current key selectable even if it's missing from the loaded data.
  const keyOptions = (keys.includes(column.accessorKey) ? keys : [column.accessorKey, ...keys]).map(
    (key) => ({ value: key, label: key, hint: previewValue(getSampleValue(rows, key), 18) }),
  );

  return (
    <Tabs
      value={tab}
      onValueChange={(next) => openColumnTab(next as ColumnTab)}
      className="gap-0 border-t-2 p-2"
    >
      <TabsList aria-label={`${getColumnTitle(column)} settings`} className="w-full">
        {SECTIONS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} className="h-8 text-xs">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="content" className="space-y-4 pt-4 pb-1">
        <div className="space-y-2">
          <Label htmlFor={headerId}>Title</Label>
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
              // A date range is no use for a name.
              ...(column.filter !== "none" &&
                !getFilterFit(rows, accessorKey).kinds.includes(column.filter) && {
                  filter: "none",
                }),
              ...getFormatReset(column, rows, accessorKey),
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
            aria-label="Alignment"
          >
            {ALIGN_OPTIONS.map(({ value, label, icon: Icon }) => (
              <ToggleGroupItem key={value} value={value} className="flex-1 px-1">
                <Icon />
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <SwitchControl
          label="Sortable"
          description="Click the title to sort"
          checked={column.sortable}
          onChange={(sortable) => update({ sortable })}
        />

        <FilterField column={column} onChange={(filter) => update({ filter })} />
      </TabsContent>

      <TabsContent value="cell" className="space-y-4 pt-4 pb-1">
        <FormatFields column={column} onChange={update} />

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

        {/* Badges have colors of their own. */}
        {column.format !== "badge" && (
          <ColorControl
            label="Text color"
            value={column.textColor}
            onChange={(textColor) => update({ textColor })}
            presets={TEXT_COLOR_PRESETS}
            clearable
          />
        )}
      </TabsContent>

      <TabsContent value="pinning" className="space-y-4 pt-4 pb-1">
        <SegmentedControl
          label="Pin column"
          value={column.pin}
          onChange={(pin) => update({ pin })}
          options={PIN_OPTIONS}
        />
        {column.pin !== "none" && (
          <SliderControl
            label="Pinned width"
            value={column.width}
            onChange={(width) => update({ width })}
            {...PIN_WIDTH_RANGE}
          />
        )}
        <p className="text-xs text-muted-foreground">
          {column.pin === "none"
            ? "Pinned columns stay visible while the table scrolls sideways."
            : "The divider and shadow are under Pinned columns, below the list."}
        </p>
      </TabsContent>

      {/* These look the same in every column, so their settings are in another step. */}
      <div className="mt-3 flex flex-wrap gap-x-4 border-t-2 pt-1">
        {STYLE_LINKS.map(({ section, label }) => (
          <Button
            key={section}
            variant="link"
            size="sm"
            className="border-x-0 px-0 text-xs underline"
            // Enter and Space arrive as clicks without a click count.
            onClick={(event) => openSettings(section, { focus: event.detail === 0 })}
          >
            {label}
          </Button>
        ))}
      </div>
    </Tabs>
  );
}
