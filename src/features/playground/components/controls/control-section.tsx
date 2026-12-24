"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useId, useRef } from "react";

import {
  type SectionId,
  finishOpening,
  toggleSection,
  usePanelStore,
} from "../../store/use-panel-store";

type ControlSectionProps = {
  id: SectionId;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

/** A group of settings that opens and closes. Every panel is a stack of these. */
export function ControlSection({ id, title, defaultOpen = false, children }: ControlSectionProps) {
  const contentId = useId();
  const open = usePanelStore((state) => state.sections[id] ?? defaultOpen);
  // A column in the section scrolls to itself.
  const shouldScroll = usePanelStore(
    ({ scrollTo }) => scrollTo?.sectionId === id && scrollTo.columnId === null,
  );
  const ref = useRef<HTMLElement>(null);
  const Icon = open ? MinusIcon : PlusIcon;

  useEffect(() => {
    if (!shouldScroll) return;
    finishOpening(ref.current);
  }, [shouldScroll]);

  return (
    <section ref={ref} className="border-b-2">
      <h3 className="text-base font-semibold">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? contentId : undefined}
          onClick={() => toggleSection(id, !open)}
          className="flex h-12 w-full items-center justify-between px-5 text-left focus-ring -outline-offset-4! hover:bg-accent"
        >
          {title}
          <Icon size={16} weight="bold" aria-hidden />
        </button>
      </h3>
      {open && (
        <div id={contentId} className="space-y-5 px-5 pt-1 pb-6">
          {children}
        </div>
      )}
    </section>
  );
}
