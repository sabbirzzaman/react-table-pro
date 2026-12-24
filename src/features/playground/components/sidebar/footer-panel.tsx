"use client";

import { TOTAL_FORMATS, type TotalFormat } from "@/components/data-table";

import {
  PAGE_SIZE_OPTIONS,
  PAGINATION_BUTTON_SHAPES,
  PAGINATION_BUTTON_STYLES,
  SURFACE_PRESETS,
  TOTAL_STYLE_OPTIONS,
} from "../../config";
import { useAppearanceStore, useSwatchMode } from "../../store/use-appearance-store";
import {
  AppearanceColorField,
  AppearanceSegmentedField,
  AppearanceSelectField,
  AppearanceSwitchField,
} from "../controls/appearance-fields";
import { ControlSection } from "../controls/control-section";
import { PanelHeader } from "./panel-header";

const TOTAL_FORMAT_OPTIONS = (Object.keys(TOTAL_FORMATS) as TotalFormat[]).map((format) => ({
  value: format,
  label: TOTAL_FORMATS[format].label,
}));

export function FooterPanel() {
  const pagination = useAppearanceStore((state) => state.appearance.pagination);
  const showTotal = useAppearanceStore((state) => state.appearance.showTotal);
  const backgroundColor = useAppearanceStore((state) => state.appearance.backgroundColor);
  const swatches = useSwatchMode();

  return (
    <div className="flex flex-col">
      <PanelHeader
        title="Footer"
        description={
          pagination || showTotal ? "Shown below the rows" : "Hidden until you turn something on"
        }
      />

      <ControlSection id="footer/pagination" title="Pagination" defaultOpen>
        <AppearanceSwitchField field="pagination" label="Split rows into pages" />
        {pagination && (
          <>
            <AppearanceSelectField
              field="pageSize"
              label="Rows per page"
              options={PAGE_SIZE_OPTIONS.map((size) => ({
                value: String(size),
                label: `${size} rows`,
              }))}
            />
            <AppearanceSegmentedField
              field="paginationButtonStyle"
              label="Button style"
              options={PAGINATION_BUTTON_STYLES}
            />
            <AppearanceSegmentedField
              field="paginationButtonShape"
              label="Button shape"
              options={PAGINATION_BUTTON_SHAPES}
            />
          </>
        )}
      </ControlSection>

      <ControlSection id="footer/total" title="Row count" defaultOpen>
        <AppearanceSwitchField field="showTotal" label="Show how many rows there are" />
        {showTotal && (
          <>
            <AppearanceSelectField
              field="totalFormat"
              label="Wording"
              options={TOTAL_FORMAT_OPTIONS}
            />
            <AppearanceSegmentedField
              field="totalStyle"
              label="Text style"
              options={TOTAL_STYLE_OPTIONS}
            />
          </>
        )}
      </ControlSection>

      {(pagination || showTotal) && (
        <ControlSection id="footer/background" title="Whole footer">
          <AppearanceColorField
            field="footerBackground"
            label="Background"
            presets={SURFACE_PRESETS[swatches]}
            clearable
            emptyLabel="Same as table"
            fallback={backgroundColor}
          />
        </ControlSection>
      )}
    </div>
  );
}
