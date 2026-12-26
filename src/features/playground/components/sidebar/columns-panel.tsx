"use client";

import {
  ArrowClockwiseIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CaretDownIcon,
  DotsSixVerticalIcon,
  PlusIcon,
  PushPinIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useDragReorder } from "@/hooks/use-drag-reorder";
import { cn } from "@/lib/utils";

import {
  PIN_SHADOW_OPACITY_RANGE,
  PIN_SHADOW_SIZE_RANGE,
  SEARCH_WIDTH_OPTIONS,
  SHADOW_COLOR_PRESETS,
} from "../../config";
import { getColumnTitle } from "../../lib/columns";
import { humanize } from "../../lib/format-value";
import { useAppearanceStore } from "../../store/use-appearance-store";
import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import { openColumn, finishOpening, usePanelStore } from "../../store/use-panel-store";
import type { ColumnConfig } from "../../types";
import {
  AppearanceColorField,
  AppearanceSegmentedField,
  AppearanceSliderField,
  AppearanceSwitchField,
  AppearanceTextField,
} from "../controls/appearance-fields";
import { ControlSection } from "../controls/control-section";
import { ColumnEditor } from "./column-editor";
import { PanelHeader } from "./panel-header";

export function ColumnsPanel() {
  const columns = useColumnsStore((state) => state.columns);
  const addColumn = useColumnsStore((state) => state.addColumn);
  const moveColumn = useColumnsStore((state) => state.moveColumn);
  const generateFromRows = useColumnsStore((state) => state.generateFromRows);
  const rows = useDataStore((state) => state.rows);
  const keys = useDataStore((state) => state.keys);
  const openColumnId = usePanelStore((state) => state.columnId);

  // Read out by screen readers after a move.
  const [announcement, setAnnouncement] = useState("");

  const handleMove = (id: string, to: number) => {
    const column = columns.find((candidate) => candidate.id === id);
    moveColumn(id, to);
    setAnnouncement(`${getColumnTitle(column)} is now column ${to + 1} of ${columns.length}`);
  };

  const { listRef, draggedIndex, getShift, startDrag } =
    useDragReorder<HTMLUListElement>(handleMove);

  const handleAdd = () => {
    // Prefer a key that isn't shown yet.
    const usedKeys = new Set(columns.map((column) => column.accessorKey));
    const key = keys.find((candidate) => !usedKeys.has(candidate)) ?? keys[0];
    if (key) openColumn(addColumn(key, rows));
  };

  return (
    <div className="flex flex-col">
      <PanelHeader
        title="Columns"
        description={`${columns.length} of ${keys.length} keys shown`}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              generateFromRows(rows);
              openColumn(null);
            }}
            title="Rebuild columns from the data's keys"
          >
            <ArrowClockwiseIcon data-icon="inline-start" />
            Regenerate
          </Button>
        }
      />

      <ControlSection id="columns/list" title="Shown in the table" defaultOpen>
        {columns.length > 0 ? (
          <ul
            ref={listRef}
            className={cn("-space-y-0.5", draggedIndex !== null && "bg-(--step)/25")}
          >
            {columns.map((column, index) => (
              <ColumnItem
                key={column.id}
                column={column}
                index={index}
                count={columns.length}
                isOpen={openColumnId === column.id}
                shift={getShift(index)}
                drag={draggedIndex === null ? null : draggedIndex === index ? "self" : "other"}
                onMove={(to) => handleMove(column.id, to)}
                onDragStart={(event) => startDrag(event, column.id, index)}
              />
            ))}
          </ul>
        ) : (
          <p className="border-2 border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            No columns yet
          </p>
        )}

        <Button variant="outline" className="w-full" onClick={handleAdd} disabled={!keys.length}>
          <PlusIcon data-icon="inline-start" />
          Add column
        </Button>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </ControlSection>

      <PinnedColumnsStyle hasPinned={columns.some((column) => column.pin !== "none")} />
      <SearchFields />
    </div>
  );
}

function SearchFields() {
  const search = useAppearanceStore((state) => state.appearance.search);

  return (
    <ControlSection id="columns/search" title="Search">
      <AppearanceSwitchField
        field="search"
        label="Show a search box"
        description="Filters the rows while typing, by every column in the table"
      />
      {search && (
        <>
          <AppearanceTextField
            field="searchPlaceholder"
            label="Placeholder"
            description="Shown while the box is empty. Screen readers use it as the box's name."
          />
          <AppearanceSegmentedField
            field="searchWidth"
            label="Width"
            options={SEARCH_WIDTH_OPTIONS}
          />
        </>
      )}
    </ControlSection>
  );
}

/** Table-wide look of pinned columns — shown here, next to where columns get pinned. */
function PinnedColumnsStyle({ hasPinned }: { hasPinned: boolean }) {
  const pinShadow = useAppearanceStore((state) => state.appearance.pinShadow);

  return (
    <ControlSection id="columns/pinned" title="Pinned columns">
      {!hasPinned && (
        <p className="text-xs text-muted-foreground">
          No column is pinned yet. Open one above and choose Pinning to see these in the preview.
        </p>
      )}
      <AppearanceSwitchField
        field="pinDivider"
        label="Divider line"
        description="Border between pinned and scrolling columns"
      />
      <AppearanceSwitchField
        field="pinShadow"
        label="Shadow"
        description="Pinned columns cast a shadow over scrolling ones"
      />
      {pinShadow && (
        <>
          <AppearanceSliderField
            field="pinShadowSize"
            label="Shadow size"
            {...PIN_SHADOW_SIZE_RANGE}
          />
          <AppearanceSliderField
            field="pinShadowOpacity"
            label="Shadow strength"
            unit="%"
            {...PIN_SHADOW_OPACITY_RANGE}
          />
          <AppearanceColorField
            field="pinShadowColor"
            label="Shadow color"
            presets={SHADOW_COLOR_PRESETS}
          />
        </>
      )}
    </ControlSection>
  );
}

type ColumnItemProps = {
  column: ColumnConfig;
  index: number;
  count: number;
  isOpen: boolean;
  /** Offset (px) while a row is being dragged. */
  shift: number;
  /** Which row is being dragged: this one, another one, or none. */
  drag: "self" | "other" | null;
  onMove: (to: number) => void;
  onDragStart: (event: PointerEvent<HTMLElement>) => void;
};

function ColumnItem({
  column,
  index,
  count,
  isOpen,
  shift,
  drag,
  onMove,
  onDragStart,
}: ColumnItemProps) {
  const removeColumn = useColumnsStore((state) => state.removeColumn);
  const ref = useRef<HTMLLIElement>(null);
  const title = getColumnTitle(column);

  const shouldScroll = usePanelStore((state) => state.scrollTo?.columnId === column.id);

  // Opening a column near the bottom would leave its settings out of view.
  useEffect(() => {
    if (isOpen) ref.current?.scrollIntoView({ block: "nearest" });
  }, [isOpen]);

  // Opened from outside the list, maybe again after scrolling away from it.
  useEffect(() => {
    if (!shouldScroll) return;
    finishOpening(ref.current);
  }, [shouldScroll]);

  return (
    <li
      ref={ref}
      style={shift ? { transform: `translateY(${shift}px)` } : undefined}
      className={cn(
        "relative scroll-my-3 border-2 bg-background focus-within:z-1",
        drag === "self" && "z-10! shadow-[4px_4px_0_0_var(--block)]",
        // Only during a drag, so nothing slides once the new order is in place.
        drag === "other" && "transition-transform duration-150 motion-reduce:transition-none",
      )}
    >
      <div className="flex h-10 items-center pr-0.5 touch:h-12">
        {/* Pointer only. Keyboards and screen readers use the up and down buttons. */}
        <span
          aria-hidden
          title="Drag to reorder"
          onPointerDown={onDragStart}
          className={cn(
            "flex h-full w-7 shrink-0 touch-none items-center justify-center text-muted-foreground select-none hover:bg-accent hover:text-foreground touch:w-11",
            drag === "self" ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <DotsSixVerticalIcon size={16} weight="bold" />
        </span>
        <button
          type="button"
          onClick={() => openColumn(isOpen ? null : column.id)}
          aria-expanded={isOpen}
          className="flex h-full min-w-0 flex-1 items-center gap-1.5 pl-1 text-left focus-ring -outline-offset-2! hover:bg-accent"
        >
          <CaretDownIcon
            size={12}
            weight="bold"
            aria-hidden
            className={cn("shrink-0", !isOpen && "-rotate-90")}
          />
          {column.pin !== "none" && (
            <PushPinIcon
              size={14}
              weight="fill"
              className="shrink-0"
              aria-label={`Pinned ${column.pin === "start" ? "left" : "right"}`}
            />
          )}
          <span className="min-w-0 truncate text-sm font-medium">{title}</span>
          {/* The key only says something new once the title was changed. */}
          {column.header !== humanize(column.accessorKey) && (
            <span className="min-w-0 shrink-2 truncate font-mono text-xs text-muted-foreground">
              {column.accessorKey}
            </span>
          )}
        </button>

        <MoveButton
          label={`Move ${title} up`}
          disabled={index === 0}
          onClick={() => onMove(index - 1)}
        >
          <ArrowUpIcon />
        </MoveButton>
        <MoveButton
          label={`Move ${title} down`}
          disabled={index === count - 1}
          onClick={() => onMove(index + 1)}
        >
          <ArrowDownIcon />
        </MoveButton>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => removeColumn(column.id)}
          aria-label={`Delete ${title}`}
          title="Delete column"
          className="text-muted-foreground hover:text-destructive"
        >
          <TrashIcon />
        </Button>
      </div>

      {isOpen && <ColumnEditor column={column} />}
    </li>
  );
}

type MoveButtonProps = {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** Stays focusable at the ends of the list, so repeated presses don't lose the keyboard focus. */
function MoveButton({ label, disabled, onClick, children }: MoveButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className="aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent"
    >
      {children}
    </Button>
  );
}
