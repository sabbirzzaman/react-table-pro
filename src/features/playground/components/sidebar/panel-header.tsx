import type { ReactNode } from "react";

type PanelHeaderProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

/** Title band in the open step's color (`--step`, set by the sidebar). */
export function PanelHeader({ title, description, action }: PanelHeaderProps) {
  return (
    <div className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b-2 bg-(--step) px-5 py-2.5 text-(--step-foreground) [--ring:var(--step-foreground)] max-lg:pr-18">
      <div className="min-w-0">
        <h2 className="text-xl leading-tight type-display">{title}</h2>
        {description && <p className="truncate text-xs">{description}</p>}
      </div>
      {action}
    </div>
  );
}
