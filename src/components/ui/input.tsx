import * as React from "react";
import { cn } from "cn";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 border-2 border-input bg-background px-2.5 py-1 text-base focus-ring file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-45 aria-invalid:border-destructive md:text-sm touch:h-11",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
