"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { type ReactNode, useId } from "react";
import { create } from "zustand";

/** Sections the user opened or closed. Kept here because panels unmount when the step changes. */
const useToggledSections = create<Record<string, boolean>>(() => ({}));

type ControlSectionProps = {
  /** Unique across all panels, e.g. "style/header". */
  id: string;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

/** A group of settings that opens and closes. Every panel is a stack of these. */
export function ControlSection({ id, title, defaultOpen = false, children }: ControlSectionProps) {
  const contentId = useId();
  const open = useToggledSections((state) => state[id] ?? defaultOpen);
  const Icon = open ? MinusIcon : PlusIcon;

  return (
    <section className="border-b-2">
      <h3 className="text-base font-semibold">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? contentId : undefined}
          onClick={() => useToggledSections.setState({ [id]: !open })}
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
