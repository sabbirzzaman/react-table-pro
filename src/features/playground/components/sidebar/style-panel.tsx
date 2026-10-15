"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import { BORDER_PRESETS, PRIMARY_PRESETS, RANGES } from "../../config";
import { useAppearanceStore } from "../../store/use-appearance-store";
import { ColorControl } from "../controls/color-control";
import { ControlSection } from "../controls/control-section";
import { SliderControl } from "../controls/slider-control";
import { SwitchControl } from "../controls/switch-control";
import { VariantControl } from "../controls/variant-control";

export function StylePanel() {
  const appearance = useAppearanceStore((state) => state.appearance);
  const setAppearance = useAppearanceStore((state) => state.setAppearance);
  const reset = useAppearanceStore((state) => state.reset);

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <Button variant="ghost" size="sm" onClick={reset}>
          <ArrowCounterClockwiseIcon data-icon="inline-start" />
          Reset
        </Button>
      </div>

      <ControlSection title="Colors">
        <ColorControl
          label="Primary color"
          value={appearance.primaryColor}
          onChange={(value) => setAppearance("primaryColor", value)}
          presets={PRIMARY_PRESETS}
        />
        <ColorControl
          label="Border color"
          value={appearance.borderColor}
          onChange={(value) => setAppearance("borderColor", value)}
          presets={BORDER_PRESETS}
        />
      </ControlSection>

      <ControlSection title="Layout">
        <VariantControl
          value={appearance.variant}
          onChange={(value) => setAppearance("variant", value)}
        />
        <SwitchControl
          label="Sticky header"
          description="Header stays visible while rows scroll"
          checked={appearance.stickyHeader}
          onChange={(value) => setAppearance("stickyHeader", value)}
        />
        {appearance.stickyHeader && (
          <SliderControl
            label="Max height"
            value={appearance.maxHeight}
            onChange={(value) => setAppearance("maxHeight", value)}
            {...RANGES.maxHeight}
          />
        )}
      </ControlSection>

      <ControlSection title="Sizing">
        <SliderControl
          label="Border radius"
          value={appearance.borderRadius}
          onChange={(value) => setAppearance("borderRadius", value)}
          {...RANGES.borderRadius}
        />
        <SliderControl
          label="Header height"
          value={appearance.headerHeight}
          onChange={(value) => setAppearance("headerHeight", value)}
          {...RANGES.headerHeight}
        />
        <SliderControl
          label="Row height"
          value={appearance.rowHeight}
          onChange={(value) => setAppearance("rowHeight", value)}
          {...RANGES.rowHeight}
        />
      </ControlSection>
    </div>
  );
}
