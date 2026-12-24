import { ArrowLeftIcon, CaretDownIcon, TableIcon } from "@phosphor-icons/react/dist/ssr";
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
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b-2 bg-background px-4 sm:px-5">
        <Link href="/" className="flex min-w-0 items-center gap-3 focus-ring">
          <span className="hidden size-9 shrink-0 items-center justify-center bg-primary text-primary-foreground sm:flex">
            <TableIcon size={20} weight="bold" />
          </span>
          <span className="truncate type-display max-[22rem]:text-sm sm:text-xl">
            React Table Pro
          </span>
        </Link>
        <span className="text-sm text-muted-foreground max-sm:hidden">Docs</span>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Button asChild>
            <Link href="/">
              <ArrowLeftIcon data-icon="inline-start" className="max-[22rem]:hidden" />
              Builder
            </Link>
          </Button>
        </div>
      </header>

      {/* Same layout as the builder: a panel on the left, and a sheet on paper next to it. */}
      <div className="paper-grain lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] overflow-y-auto border-r-2 bg-background px-3 py-6 lg:block">
          <DocsNav groups={DOCS_NAV} />
        </aside>

        <div className="mx-auto w-full max-w-4xl min-w-0 bg-background md:border-x-2">
          <details className="group border-b-2 lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 text-sm font-semibold focus-ring -outline-offset-2! sm:px-10 [&::-webkit-details-marker]:hidden">
              On this page
              <CaretDownIcon size={14} weight="bold" className="group-open:rotate-180" />
            </summary>
            <div className="px-2 pb-4 sm:px-7">
              <DocsNav groups={DOCS_NAV} />
            </div>
          </details>

          <main className="prose max-w-none px-5 py-10 wrap-break-word prose-ink sm:px-10 sm:py-12 prose-headings:scroll-mt-24 prose-h1:text-[1.75rem] prose-h1:leading-tight prose-h1:type-display prose-h2:mt-14 prose-h2:border-t-2 prose-h2:pt-8 prose-h2:text-xl prose-h2:type-display prose-h3:mt-10 prose-h3:text-base prose-a:font-medium prose-a:underline-offset-4 prose-a:focus-ring prose-code:font-medium prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-none prose-pre:border-2 prose-pre:text-[13px] prose-li:my-1 [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
