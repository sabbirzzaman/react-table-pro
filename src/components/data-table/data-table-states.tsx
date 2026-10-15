import { CircleNotchIcon, TrayIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export function DataTableLoading({ children = "Loading..." }: { children?: ReactNode }) {
  return (
    <div className="flex h-56 w-full items-center justify-center gap-2 text-sm text-(--dt-text-muted)">
      <CircleNotchIcon size={20} weight="bold" className="animate-spin text-(--dt-primary)" />
      {children}
    </div>
  );
}

export function DataTableEmpty({
  title = "No data found",
  description = "Once there is data, it will show up here.",
}: {
  title?: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="flex h-56 w-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-(--dt-primary-soft) text-(--dt-primary)">
        <TrayIcon size={24} weight="duotone" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="max-w-xs text-sm text-(--dt-text-muted)">{description}</p>
      </div>
    </div>
  );
}
