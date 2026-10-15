import type { ReactNode } from "react";

export function ControlSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-b px-5 py-5 last:border-b-0">
      <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
