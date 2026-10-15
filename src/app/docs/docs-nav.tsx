"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type NavItem = { id: string; label: string };

/** A heading counts as "current" once it scrolls above this line (sticky header + breathing room). */
const ACTIVE_OFFSET = 120;

/**
 * Id of the section being read: the last heading above the offset line. At the very
 * bottom of the page the last section wins, even if its heading never reaches the line.
 */
function useActiveSection(ids: string[]) {
  const [activeId, setActiveId] = useState(ids[0]);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      let current = ids[0];
      for (const id of ids) {
        const heading = document.getElementById(id);
        if (heading && heading.getBoundingClientRect().top <= ACTIVE_OFFSET) current = id;
      }
      setActiveId(atBottom ? ids[ids.length - 1] : current);
    };

    // One update per frame, however fast the scroll events come in.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    onScroll(); // initial position (e.g. opened with #pagination in the URL)
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return activeId;
}

export function DocsNav({ items }: { items: NavItem[] }) {
  const [ids] = useState(() => items.map((item) => item.id));
  const activeId = useActiveSection(ids);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);

  // Keep the highlighted link visible when the sidebar itself is scrollable. Scrolls only
  // the sidebar — scrollIntoView() would also scroll the page (the sidebar is sticky) and
  // fight the reader's own scrolling.
  useEffect(() => {
    const link = activeLinkRef.current;
    const container = link?.closest("aside");
    if (!link || !container) return;

    const linkBox = link.getBoundingClientRect();
    const containerBox = container.getBoundingClientRect();
    if (linkBox.top < containerBox.top) container.scrollTop -= containerBox.top - linkBox.top;
    else if (linkBox.bottom > containerBox.bottom) {
      container.scrollTop += linkBox.bottom - containerBox.bottom;
    }
  }, [activeId]);

  return (
    <nav aria-label="On this page" className="flex flex-col gap-0.5 border-l text-sm">
      {items.map((item) => {
        const isActive = item.id === activeId;

        return (
          <a
            key={item.id}
            ref={isActive ? activeLinkRef : undefined}
            href={`#${item.id}`}
            aria-current={isActive ? "location" : undefined}
            className={cn(
              "-ml-px border-l-2 border-transparent py-1 pr-2 pl-3 text-muted-foreground transition-colors hover:text-foreground",
              isActive && "border-primary font-medium text-foreground",
            )}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
