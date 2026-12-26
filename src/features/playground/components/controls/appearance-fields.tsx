"use client";

import type { ComponentProps } from "react";

import type { TableAppearance } from "@/components/data-table";

import { useAppearanceField } from "../../store/use-appearance-store";
import { ColorControl } from "./color-control";
import { SegmentedControl } from "./segmented-control";
import { SelectControl } from "./select-control";
import { SliderControl } from "./slider-control";
import { SwitchControl } from "./switch-control";
import { TextControl } from "./text-control";

/*
 * Controls bound to one key of the appearance store:
 *   <AppearanceColorField field="borderColor" label="Border color" />
 * Each subscribes to its own key only, so changing one control doesn't re-render the rest.
 */

type KeysOfType<T> = {
  [K in keyof TableAppearance]: TableAppearance[K] extends T ? K : never;
}[keyof TableAppearance];

type Bound<TProps, TValue> = Omit<TProps, "value" | "checked" | "onChange"> & {
  field: KeysOfType<TValue>;
};

export function AppearanceColorField({
  field,
  ...props
}: Bound<ComponentProps<typeof ColorControl>, string>) {
  const { value, onChange } = useAppearanceField(field);
  return <ColorControl {...props} value={value as string} onChange={onChange} />;
}

export function AppearanceTextField({
  field,
  ...props
}: Bound<ComponentProps<typeof TextControl>, string>) {
  const { value, onChange } = useAppearanceField(field);
  return <TextControl {...props} value={value as string} onChange={onChange} />;
}

export function AppearanceSliderField({
  field,
  ...props
}: Bound<ComponentProps<typeof SliderControl>, number>) {
  const { value, onChange } = useAppearanceField(field);
  return <SliderControl {...props} value={value as number} onChange={onChange} />;
}

export function AppearanceSwitchField({
  field,
  ...props
}: Bound<ComponentProps<typeof SwitchControl>, boolean>) {
  const { value, onChange } = useAppearanceField(field);
  return <SwitchControl {...props} checked={value as boolean} onChange={onChange} />;
}

export function AppearanceSegmentedField<K extends KeysOfType<string>>({
  field,
  ...props
}: Omit<ComponentProps<typeof SegmentedControl<TableAppearance[K]>>, "value" | "onChange"> & {
  field: K;
}) {
  const { value, onChange } = useAppearanceField(field);
  return <SegmentedControl {...props} value={value} onChange={onChange} />;
}

/** Select for numeric or string keys (values travel as strings through the <select>). */
export function AppearanceSelectField({
  field,
  ...props
}: Bound<ComponentProps<typeof SelectControl>, string | number>) {
  const { value, onChange } = useAppearanceField(field);
  return (
    <SelectControl
      {...props}
      value={String(value)}
      onChange={(next) =>
        (onChange as (value: string | number) => void)(
          typeof value === "number" ? Number(next) : next,
        )
      }
    />
  );
}
