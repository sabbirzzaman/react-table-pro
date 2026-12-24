import { InfoIcon, LightbulbIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  info: { icon: InfoIcon, className: "bg-step-columns text-step-columns-foreground" },
  tip: { icon: LightbulbIcon, className: "bg-step-data text-step-data-foreground" },
  warning: { icon: WarningIcon, className: "bg-step-style text-step-style-foreground" },
};

/** Highlighted note for the docs: `<Callout type="warning">…</Callout>` in MDX. */
export function Callout({
  type = "info",
  children,
}: {
  type?: keyof typeof TONES;
  children: ReactNode;
}) {
  const { icon: Icon, className } = TONES[type];

  return (
    <div className="my-6 flex border-2 text-sm">
      <div className={cn("flex shrink-0 justify-center border-r-2 px-2.5 py-3", className)}>
        <Icon size={20} weight="bold" aria-hidden />
      </div>
      <div className="min-w-0 px-4 py-3 [&>p]:my-0 [&>p+p]:mt-2">{children}</div>
    </div>
  );
}
