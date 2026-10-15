"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { useShallow } from "zustand/react/shallow";

import { resolveTextColors } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  BORDER_PRESETS,
  HOVER_BAR_WIDTH_RANGE,
  HOVER_STYLE_OPTIONS,
  PRIMARY_PRESETS,
  RANGES,
  SURFACE_PRESETS,
  TABLE_COLOR_PRESETS,
  TEXT_PRESETS,
} from "../../config";
import { useThemeMode } from "../../hooks/use-theme-mode";
import {
  matchesColorPreset,
  useAppearanceField,
  useAppearanceStore,
} from "../../store/use-appearance-store";
import {
  AppearanceColorField,
  AppearanceSegmentedField,
  AppearanceSliderField,
  AppearanceSwitchField,
} from "../controls/appearance-fields";
import { ControlSection } from "../controls/control-section";
import { VariantControl } from "../controls/variant-control";

export function StylePanel() {
  const reset = useAppearanceStore((state) => state.reset);
  const variant = useAppearanceField("variant");
  const borderColor = useAppearanceStore((state) => state.appearance.borderColor);
  const primaryColor = useAppearanceStore((state) => state.appearance.primaryColor);
  const stickyHeader = useAppearanceStore((state) => state.appearance.stickyHeader);
  const hoverStyle = useAppearanceStore((state) => state.appearance.hoverStyle);
  // Resolved "Auto" colors, so the swatches show what the table actually uses.
  const textColors = useAppearanceStore(useShallow((state) => resolveTextColors(state.appearance)));
  const mode = useThemeMode();
  const surfaces = SURFACE_PRESETS[mode ?? "light"];
  const borders = BORDER_PRESETS[mode ?? "light"];

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <Button variant="ghost" size="sm" onClick={() => reset(mode ?? "light")}>
          <ArrowCounterClockwiseIcon data-icon="inline-start" />
          Reset
        </Button>
      </div>

      <ControlSection title="Colors">
        <TableColorPresets />
        <AppearanceColorField
          field="primaryColor"
          label="Primary color"
          presets={PRIMARY_PRESETS}
        />
        <AppearanceColorField field="backgroundColor" label="Table background" presets={surfaces} />
        <AppearanceColorField
          field="headerBackground"
          label="Header background"
          presets={surfaces}
        />
        <AppearanceColorField field="borderColor" label="Border color" presets={borders} />
        <AppearanceColorField
          field="headerBorderColor"
          label="Header bottom border"
          presets={borders}
          clearable
          emptyLabel="Same as border"
          fallback={borderColor}
        />
        <AppearanceColorField
          field="textColor"
          label="Text color"
          presets={TEXT_PRESETS}
          clearable
          emptyLabel="Auto (from background)"
          fallback={textColors.text}
        />
        <AppearanceColorField
          field="headerTextColor"
          label="Header text"
          presets={TEXT_PRESETS}
          clearable
          emptyLabel="Auto (muted text)"
          fallback={textColors.header}
        />
      </ControlSection>

      <ControlSection title="Layout">
        <VariantControl {...variant} />
        {variant.value === "striped" && (
          <>
            <AppearanceColorField field="stripeOddColor" label="Odd rows" presets={surfaces} />
            <AppearanceColorField field="stripeEvenColor" label="Even rows" presets={surfaces} />
          </>
        )}
        <AppearanceSwitchField
          field="stickyHeader"
          label="Sticky header"
          description="Header stays visible while rows scroll"
        />
        {stickyHeader && (
          <AppearanceSliderField field="maxHeight" label="Max height" {...RANGES.maxHeight} />
        )}
      </ControlSection>

      <ControlSection title="Row hover">
        <AppearanceSegmentedField
          field="hoverStyle"
          label="Hover style"
          options={HOVER_STYLE_OPTIONS}
        />
        <AppearanceColorField
          field="hoverColor"
          label="Hover background"
          presets={surfaces}
          clearable
          emptyLabel="None"
        />
        {hoverStyle === "bar" && (
          <>
            <AppearanceColorField
              field="hoverBarColor"
              label="Bar color"
              presets={PRIMARY_PRESETS}
              clearable
              emptyLabel="Primary color"
              fallback={primaryColor}
            />
            <AppearanceSliderField
              field="hoverBarWidth"
              label="Bar width"
              {...HOVER_BAR_WIDTH_RANGE}
            />
          </>
        )}
      </ControlSection>

      <ControlSection title="Sizing">
        <AppearanceSliderField
          field="borderRadius"
          label="Border radius"
          {...RANGES.borderRadius}
        />
        <AppearanceSliderField
          field="headerHeight"
          label="Header height"
          {...RANGES.headerHeight}
        />
        <AppearanceSliderField field="rowHeight" label="Row height" {...RANGES.rowHeight} />
      </ControlSection>
    </div>
  );
}

/** One-click light/dark surface colors (text colors go back to "Auto"). */
function TableColorPresets() {
  const appearance = useAppearanceStore((state) => state.appearance);
  const applyColorPreset = useAppearanceStore((state) => state.applyColorPreset);

  return (
    <div className="grid grid-cols-2 gap-2">
      {(["light", "dark"] as const).map((preset) => {
        const colors = TABLE_COLOR_PRESETS[preset];
        const isActive = matchesColorPreset(appearance, preset);

        return (
          <button
            key={preset}
            type="button"
            onClick={() => applyColorPreset(preset)}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors hover:bg-muted/60",
              isActive && "border-primary bg-primary/5 text-primary",
            )}
          >
            {/* Mini table: header strip over the body color. */}
            <span
              className="flex h-6 w-8 shrink-0 flex-col overflow-hidden rounded border"
              style={{ backgroundColor: colors.backgroundColor, borderColor: colors.borderColor }}
            >
              <span className="h-2" style={{ backgroundColor: colors.headerBackground }} />
            </span>
            {preset === "light" ? "Light table" : "Dark table"}
          </button>
        );
      })}
    </div>
  );
}
