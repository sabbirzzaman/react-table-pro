import { ArrowLeftIcon, TableIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

import { DocsNav } from "./docs-nav";
import { DOCS_NAV } from "./nav";

export const metadata: Metadata = {
  title: "Docs · React Table Pro",
  description:
    "Prerequisites, builder guide, export and usage reference for the React Table Pro DataTable.",
};

export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <TableIcon size={18} weight="bold" />
          </span>
          <span className="text-sm font-semibold">
            React Table Pro <span className="font-normal text-muted-foreground">/ Docs</span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeftIcon data-icon="inline-start" />
              Builder
            </Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-10 px-4 sm:px-6">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 lg:block">
          <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            On this page
          </p>
          <DocsNav items={DOCS_NAV} />
        </aside>

        <main className="prose max-w-3xl min-w-0 flex-1 py-10 dark:prose-invert prose-headings:scroll-mt-20 prose-h2:mt-16 prose-h2:border-t prose-h2:pt-10 prose-a:text-primary prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:text-[13px] [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-normal">
          {children}
        </main>
      </div>
    </div>
  );
}
