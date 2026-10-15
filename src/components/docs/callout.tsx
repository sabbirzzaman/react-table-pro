import { InfoIcon, LightbulbIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  info: { icon: InfoIcon, className: "border-sky-500/30 bg-sky-500/5 [&>svg]:text-sky-600" },
  tip: {
    icon: LightbulbIcon,
    className: "border-emerald-500/30 bg-emerald-500/5 [&>svg]:text-emerald-600",
  },
  warning: {
    icon: WarningIcon,
    className: "border-amber-500/40 bg-amber-500/5 [&>svg]:text-amber-600",
  },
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
    <div className={cn("my-6 flex gap-3 rounded-lg border px-4 py-3 text-sm", className)}>
      <Icon size={18} weight="duotone" className="mt-0.5 shrink-0" />
      <div className="min-w-0 [&>p]:my-0 [&>p+p]:mt-2">{children}</div>
    </div>
  );
}
