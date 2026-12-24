/* Shared by Select and DropdownMenu, so every pop-up list looks and behaves the same. */

export const menuPanel =
  "z-50 border-2 border-border bg-popover text-popover-foreground shadow-[4px_4px_0_0_var(--block)] duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 motion-reduce:animate-none";

/** Highlighted = paper fill. Checked = solid fill, with an inner frame while highlighted. */
export const menuItem =
  "relative flex min-h-8 cursor-default items-center gap-2 px-2.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45 data-checked:bg-primary data-checked:font-semibold data-checked:text-primary-foreground data-checked:[--muted-foreground:var(--primary-foreground)] data-checked:focus:bg-primary data-checked:focus:text-primary-foreground data-checked:focus:shadow-[inset_0_0_0_2px_var(--primary),inset_0_0_0_4px_var(--primary-foreground)] touch:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
