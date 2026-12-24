"use client";

import { useEffect, useRef, useState } from "react";

type NavGroup = { title: string; items: { id: string; label: string }[] };

/** A heading counts as "current" once it scrolls above this line (sticky header + breathing room). */
const ACTIVE_OFFSET = 128;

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

export function DocsNav({ groups }: { groups: NavGroup[] }) {
  const [ids] = useState(() => groups.flatMap((group) => group.items.map((item) => item.id)));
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
    <nav aria-label="On this page" className="space-y-5">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="px-3 pb-1.5 text-xs text-muted-foreground">{group.title}</p>
          <ul>
            {group.items.map((item) => {
              const isActive = item.id === activeId;

              return (
                <li key={item.id}>
                  <a
                    ref={isActive ? activeLinkRef : undefined}
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className="flex min-h-8 items-center px-3 py-1 text-sm focus-ring -outline-offset-2! hover:bg-muted aria-[current]:bg-primary aria-[current]:font-semibold aria-[current]:text-primary-foreground aria-[current]:[--ring:var(--primary-foreground)] touch:min-h-11"
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
