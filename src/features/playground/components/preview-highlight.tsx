"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import {
  type PreviewTarget,
  type TargetBounds,
  getPreviewTarget,
  measureTarget,
} from "../lib/preview-target";
import type { ColumnConfig } from "../types";

type PreviewHighlightProps = {
  enabled: boolean;
  columns: ColumnConfig[];
  /** The previewed table. */
  children: ReactNode;
};

type Highlight = { target: PreviewTarget; bounds: TargetBounds; columns: ColumnConfig[] };

/**
 * Outlines and names the part of the table under the pointer or the keyboard focus. Drawn over
 * the table instead of inside it, so the table itself stays exactly as it is exported.
 */
export function PreviewHighlight({ enabled, columns, children }: PreviewHighlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const target = highlight?.target;

  const show = (next: PreviewTarget | null) => {
    const bounds = next && ref.current && measureTarget(next, columns, ref.current);
    setHighlight(bounds ? { target: next, bounds, columns } : null);
  };
  const track = (element: EventTarget) =>
    show(enabled ? getPreviewTarget(element as Element, columns) : null);

  // The part can change size while it is outlined, e.g. when the window or the sheet resizes.
  useEffect(() => {
    const container = ref.current;
    if (!target || !container) return;
    const observer = new ResizeObserver(() =>
      setHighlight((current) => {
        const bounds = current && measureTarget(current.target, current.columns, container);
        return bounds ? { ...current, bounds } : null;
      }),
    );
    observer.observe(container);
    observer.observe(target.element);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div
      ref={ref}
      className="relative"
      // A finger has no hover: a tap opens the settings right away.
      onPointerOver={(event) => event.pointerType !== "touch" && track(event.target)}
      onPointerLeave={() => setHighlight(null)}
      onFocus={(event) => event.target.matches(":focus-visible") && track(event.target)}
      onBlur={() => setHighlight(null)}
      onScrollCapture={() => target && show(target)}
    >
      {children}
      {/* Skips one render after the columns change, when the outlined part may be gone. */}
      {enabled && highlight?.columns === columns && (
        <Outline label={highlight.target.label} bounds={highlight.bounds} />
      )}
    </div>
  );
}

function Outline({ label, bounds }: { label: string; bounds: TargetBounds }) {
  const { alignEnd, ...box } = bounds;

  return (
    // Two lines, one light and one dark, so it shows on light and dark tables alike.
    <div
      aria-hidden
      className="pointer-events-none absolute z-20 border-2 border-primary outline-2 -outline-offset-4 outline-primary-foreground"
      style={box}
    >
      {/* Sits on top of the part, and stays in view while a long table scrolls. */}
      <div className={cn("absolute -top-6.5 bottom-0", alignEnd ? "-right-0.5" : "-left-0.5")}>
        <span className="sticky top-18 flex h-6 max-w-56 items-center bg-primary px-2 text-xs font-semibold text-primary-foreground outline-2 outline-primary-foreground">
          <span className="truncate">{label}</span>
        </span>
      </div>
    </div>
  );
}
