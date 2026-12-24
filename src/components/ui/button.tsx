import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 border-2 border-transparent text-sm font-semibold whitespace-nowrap focus-ring select-none disabled:pointer-events-none disabled:opacity-45 aria-invalid:border-destructive touch:min-h-11 touch:min-w-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "press-block border-primary bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_82%,var(--background))]",
        outline:
          "press-block border-border bg-background text-foreground hover:bg-muted aria-expanded:bg-muted",
        secondary: "press-block border-border bg-muted text-foreground hover:bg-background",
        ghost:
          "hover:border-border hover:bg-muted active:bg-primary active:text-primary-foreground aria-expanded:border-border aria-expanded:bg-muted",
        destructive:
          "press-block border-destructive bg-background text-destructive hover:bg-destructive hover:text-background",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3",
        xs: "h-8 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 px-2.5",
        lg: "h-10 px-4",
        icon: "size-9",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
