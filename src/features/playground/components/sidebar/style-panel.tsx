"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { useShallow } from "zustand/react/shallow";

import { resolveTextColors } from "@/components/data-table";
import { Button } from "@/components/ui/button";

import {
  BORDER_PRESETS,
  HOVER_BAR_WIDTH_RANGE,
  HOVER_STYLE_OPTIONS,
  PRIMARY_PRESETS,
  RANGES,
  SURFACE_PRESETS,
  TEXT_PRESETS,
} from "../../config";
import { useThemeMode } from "../../hooks/use-theme-mode";
import {
  useAppearanceField,
  useAppearanceStore,
  useSwatchMode,
} from "../../store/use-appearance-store";
import {
  AppearanceColorField,
  AppearanceSegmentedField,
  AppearanceSliderField,
  AppearanceSwitchField,
} from "../controls/appearance-fields";
import { ColorList } from "../controls/color-control";
import { ControlSection } from "../controls/control-section";
import { ThemeControl } from "../controls/theme-control";
import { VariantControl } from "../controls/variant-control";
import { PanelHeader } from "./panel-header";

/** Settings grouped by the part of the table they change. */
export function StylePanel() {
  const reset = useAppearanceStore((state) => state.reset);
  const mode = useThemeMode();

  return (
    <div className="flex flex-col">
      <PanelHeader
        title="Style"
        action={
          <Button variant="outline" size="sm" onClick={() => reset(mode ?? "light")}>
            <ArrowCounterClockwiseIcon data-icon="inline-start" />
            Reset
          </Button>
        }
      />

      <ControlSection id="style/theme" title="Theme" defaultOpen>
        <ThemeControl />
        <AppearanceColorField
          field="primaryColor"
          label="Primary color"
          presets={PRIMARY_PRESETS}
        />
      </ControlSection>
      <ControlSection id="style/table" title="Whole table">
        <TableSettings />
      </ControlSection>
      <ControlSection id="style/header" title="Header">
        <HeaderSettings />
      </ControlSection>
      <ControlSection id="style/rows" title="Rows">
        <RowSettings />
      </ControlSection>
    </div>
  );
}

function TableSettings() {
  const variant = useAppearanceField("variant");
  // Resolved "Auto" color, so the swatch shows what the table actually uses.
  const text = useAppearanceStore((state) => resolveTextColors(state.appearance).text);
  const swatches = useSwatchMode();

  return (
    <>
      <div className="space-y-2">
        <VariantControl {...variant} />
        {variant.value === "striped" && (
          <p className="text-xs text-muted-foreground">Stripe colors are under Rows.</p>
        )}
      </div>
      <ColorList>
        <AppearanceColorField
          field="backgroundColor"
          label="Background"
          presets={SURFACE_PRESETS[swatches]}
        />
        <AppearanceColorField
          field="borderColor"
          label="Border"
          presets={BORDER_PRESETS[swatches]}
        />
        <AppearanceColorField
          field="textColor"
          label="Text"
          presets={TEXT_PRESETS}
          clearable
          emptyLabel="Auto"
          fallback={text}
        />
      </ColorList>
      <AppearanceSliderField field="borderRadius" label="Corner radius" {...RANGES.borderRadius} />
    </>
  );
}

function HeaderSettings() {
  const { borderColor, stickyHeader, headerText } = useAppearanceStore(
    useShallow(({ appearance }) => ({
      borderColor: appearance.borderColor,
      stickyHeader: appearance.stickyHeader,
      headerText: resolveTextColors(appearance).header,
    })),
  );
  const swatches = useSwatchMode();

  return (
    <>
      <ColorList>
        <AppearanceColorField
          field="headerBackground"
          label="Background"
          presets={SURFACE_PRESETS[swatches]}
        />
        <AppearanceColorField
          field="headerTextColor"
          label="Text"
          presets={TEXT_PRESETS}
          clearable
          emptyLabel="Auto"
          fallback={headerText}
        />
        <AppearanceColorField
          field="headerBorderColor"
          label="Bottom border"
          presets={BORDER_PRESETS[swatches]}
          clearable
          emptyLabel="Same as border"
          fallback={borderColor}
        />
      </ColorList>
      <AppearanceSliderField field="headerHeight" label="Height" {...RANGES.headerHeight} />
      <AppearanceSwitchField
        field="stickyHeader"
        label="Sticky header"
        description="Header stays visible while rows scroll"
      />
      {stickyHeader && (
        <AppearanceSliderField field="maxHeight" label="Max table height" {...RANGES.maxHeight} />
      )}
    </>
  );
}

function RowSettings() {
  const { variant, hoverStyle, primaryColor } = useAppearanceStore(
    useShallow(({ appearance }) => ({
      variant: appearance.variant,
      hoverStyle: appearance.hoverStyle,
      primaryColor: appearance.primaryColor,
    })),
  );
  const surfaces = SURFACE_PRESETS[useSwatchMode()];

  return (
    <>
      <AppearanceSliderField field="rowHeight" label="Height" {...RANGES.rowHeight} />
      {variant === "striped" && (
        <ColorList>
          <AppearanceColorField field="stripeOddColor" label="Odd rows" presets={surfaces} />
          <AppearanceColorField field="stripeEvenColor" label="Even rows" presets={surfaces} />
        </ColorList>
      )}
      <AppearanceSegmentedField
        field="hoverStyle"
        label="Hover style"
        options={HOVER_STYLE_OPTIONS}
      />
      <ColorList>
        <AppearanceColorField
          field="hoverColor"
          label="Hover background"
          presets={surfaces}
          clearable
          emptyLabel="None"
        />
        {hoverStyle === "bar" && (
          <AppearanceColorField
            field="hoverBarColor"
            label="Bar color"
            presets={PRIMARY_PRESETS}
            clearable
            emptyLabel="Same as primary"
            fallback={primaryColor}
          />
        )}
      </ColorList>
      {hoverStyle === "bar" && (
        <AppearanceSliderField field="hoverBarWidth" label="Bar width" {...HOVER_BAR_WIDTH_RANGE} />
      )}
    </>
  );
}
