import type { ReactNode } from "react";

type PreviewSheetProps = {
  /** Table width in px. Leave out for the full desktop width. */
  tableWidth?: number;
  /** Small print under the table. */
  caption?: ReactNode;
  children: ReactNode;
};

/** Desktop table width, in px. */
const FULL_WIDTH = 1024;
/** What the sheet adds around the table from `sm` up: 2 hole strips, 2 margins, 2 outlines. */
const SHEET_EXTRA = 2 * (32 + 20 + 2);

/** Continuous green-bar printer paper, running out from under the toolbar behind the table. */
export function PreviewSheet({ tableWidth = FULL_WIDTH, caption, children }: PreviewSheetProps) {
  return (
    <div className="flex flex-1 justify-center paper-grain xl:px-4">
      <div
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] border-border bg-bar-light shadow-[6px_0_0_0_var(--block)] transition-[max-width] duration-300 motion-reduce:transition-none max-sm:max-w-none! sm:border-x-2"
        style={{ maxWidth: tableWidth + SHEET_EXTRA }}
      >
        <HoleStrip className="border-r" />
        <div className="green-bars px-2 py-4 sm:px-5 sm:py-8">
          {children}
          {caption && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              <span className="inline-block bg-bar-light px-2 py-1">{caption}</span>
            </p>
          )}
        </div>
        <HoleStrip className="border-l" />
      </div>
    </div>
  );
}

/** Punched feed holes, with a tear-off line on the table's side. */
function HoleStrip({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`w-5.5 border-dashed border-border/60 sm:w-8 ${className} punched-holes`}
    />
  );
}
