import * as React from "react";
import { cn } from "cn";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full border-2 border-input bg-background px-2.5 py-2 text-base focus-ring placeholder:text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-45 aria-invalid:border-destructive md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
