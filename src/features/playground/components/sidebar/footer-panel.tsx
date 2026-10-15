"use client";

import { TOTAL_FORMATS, type TotalFormat } from "@/components/data-table";

import {
  PAGE_SIZE_OPTIONS,
  PAGINATION_BUTTON_SHAPES,
  PAGINATION_BUTTON_STYLES,
  SURFACE_PRESETS,
  TOTAL_STYLE_OPTIONS,
} from "../../config";
import { useThemeMode } from "../../hooks/use-theme-mode";
import { useAppearanceStore } from "../../store/use-appearance-store";
import {
  AppearanceColorField,
  AppearanceSegmentedField,
  AppearanceSelectField,
  AppearanceSwitchField,
} from "../controls/appearance-fields";
import { ControlSection } from "../controls/control-section";

const TOTAL_FORMAT_OPTIONS = (Object.keys(TOTAL_FORMATS) as TotalFormat[]).map((format) => ({
  value: format,
  label: TOTAL_FORMATS[format].label,
}));

export function FooterPanel() {
  const pagination = useAppearanceStore((state) => state.appearance.pagination);
  const showTotal = useAppearanceStore((state) => state.appearance.showTotal);
  const backgroundColor = useAppearanceStore((state) => state.appearance.backgroundColor);
  const mode = useThemeMode();

  return (
    <div className="flex flex-col">
      <div className="border-b px-5 py-3">
        <h2 className="text-sm font-semibold">Footer</h2>
        <p className="text-xs text-muted-foreground">
          {pagination || showTotal ? "Shown below the rows." : "Hidden — turn something on."}
        </p>
      </div>

      <ControlSection title="Pagination">
        <AppearanceSwitchField
          field="pagination"
          label="Pagination"
          description="Split rows into pages"
        />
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

      <ControlSection title="Total">
        <AppearanceSwitchField
          field="showTotal"
          label="Show total"
          description="Row count next to the pagination"
        />
        {showTotal && (
          <>
            <AppearanceSelectField
              field="totalFormat"
              label="Format"
              options={TOTAL_FORMAT_OPTIONS}
            />
            <AppearanceSegmentedField
              field="totalStyle"
              label="Style"
              options={TOTAL_STYLE_OPTIONS}
            />
          </>
        )}
      </ControlSection>

      {(pagination || showTotal) && (
        <ControlSection title="Colors">
          <AppearanceColorField
            field="footerBackground"
            label="Footer background"
            presets={SURFACE_PRESETS[mode ?? "light"]}
            clearable
            emptyLabel="Same as table"
            fallback={backgroundColor}
          />
        </ControlSection>
      )}
    </div>
  );
}
