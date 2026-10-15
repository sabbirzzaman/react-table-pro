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
    <div className="not-prose my-6 overflow-x-auto rounded-lg border">
      <table
        className="w-full text-left text-sm [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:bg-muted/50 [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold [&_tr]:border-b [&_tr:last-child]:border-0"
        {...props}
      />
    </div>
  ),
  Callout,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
