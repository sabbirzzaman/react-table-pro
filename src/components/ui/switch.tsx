"use client";

import * as React from "react";
import { cn } from "cn";
import { Switch as SwitchPrimitive } from "radix-ui";

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center border-2 border-input bg-background focus-ring transition-colors duration-100 after:absolute after:-inset-1.5 hover:bg-muted aria-invalid:border-destructive data-[size=default]:h-6 data-[size=default]:w-11 data-[size=sm]:h-5 data-[size=sm]:w-9 data-checked:border-primary data-checked:bg-primary data-checked:hover:bg-[color-mix(in_oklab,var(--primary)_82%,var(--background))] data-disabled:cursor-not-allowed data-disabled:opacity-45 touch:after:-inset-3",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block bg-foreground transition-[translate,background-color] duration-100 group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 motion-reduce:transition-none data-checked:bg-primary-foreground group-data-[size=default]/switch:data-checked:translate-x-5.5 group-data-[size=sm]/switch:data-checked:translate-x-4.5 data-unchecked:translate-x-0.5"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
