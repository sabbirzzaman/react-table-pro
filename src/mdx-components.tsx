import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentProps } from "react";

import { Callout } from "@/components/docs/callout";

/** Global MDX elements. Prose styling comes from the `prose` wrapper in app/docs/layout.tsx. */
const components: MDXComponents = {
  a: ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") || href.startsWith("#") ? (
      <Link href={href} {...props} />
    ) : (
      <a href={href} target="_blank" rel="noreferrer" {...props} />
    ),
  // Wide tables scroll instead of breaking the layout on small screens.
  table: (props: ComponentProps<"table">) => (
    <div className="not-prose my-6 overflow-x-auto border-2">
      <table
        className="w-full min-w-xl text-left text-sm [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_tbody_tr:first-child_td]:border-t-0 [&_td]:border-t [&_td]:border-border/25 [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-top [&_td:first-child]:font-medium [&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold"
        {...props}
      />
    </div>
  ),
  Callout,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
