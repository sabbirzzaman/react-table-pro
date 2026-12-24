"use client";

import { XIcon } from "@phosphor-icons/react";
import { type CSSProperties, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

import { ColumnsPanel } from "./columns-panel";
import { DataPanel } from "./data-panel";
import { FooterPanel } from "./footer-panel";
import { StylePanel } from "./style-panel";

// In the order people work. Every step can be opened at any time.
const STEPS = [
  { value: "data", label: "Data", panel: DataPanel },
  { value: "columns", label: "Columns", panel: ColumnsPanel },
  { value: "style", label: "Style", panel: StylePanel },
  { value: "footer", label: "Footer", panel: FooterPanel },
] as const;

/** Each step has its own ink. Its tab and panel read it from these variables. */
const stepColors = (step: string) =>
  ({
    "--step": `var(--step-${step})`,
    "--step-foreground": `var(--step-${step}-foreground)`,
  }) as CSSProperties;

/**
 * Step rail and controls. Desktop: two columns left of the preview. Smaller screens: the
 * rail is a bar along the bottom, and the controls open above it when a step is tapped.
 *
 * Renders no box of its own (`contents`), so its parts sit in the page's layout directly.
 */
export function Sidebar() {
  const [step, setStep] = useState<string>("data");
  // Only matters on smaller screens; desktop always shows the controls.
  const [isOpen, setIsOpen] = useState(false);
  const isDesktop = useMediaQuery("(width >= 64rem)", true);
  const railRef = useRef<HTMLDivElement>(null);

  const close = () => {
    railRef.current?.querySelector<HTMLElement>("[data-state=active]")?.focus();
    setIsOpen(false);
  };

  return (
    <Tabs
      value={step}
      onValueChange={(next) => {
        setStep(next);
        setIsOpen(true);
      }}
      orientation={isDesktop ? "vertical" : "horizontal"}
      className="contents"
    >
      <TabsList
        ref={railRef}
        aria-label="Steps"
        className="w-full shrink-0 border-t-2 paper-grain max-lg:order-3 lg:w-22 lg:flex-col lg:border-t-0 lg:border-r-2"
      >
        {STEPS.map(({ value, label }, index) => (
          <TabsTrigger
            key={value}
            value={value}
            // Opens the controls again after they were closed on this same step.
            onClick={() => setIsOpen(true)}
            style={stepColors(value)}
            className={cn(
              "relative m-0! h-14 gap-1.5 border-0 px-0 not-last:border-r-2 focus-visible:-outline-offset-6 lg:h-20 lg:flex-none lg:flex-col lg:justify-center lg:gap-0.5 lg:border-b-2 lg:not-last:border-r-0 touch:h-14",
              // Edge strip in the step's color. The open step is filled with it instead.
              "before:absolute before:inset-x-0 before:top-0 before:h-2 before:border-b-2 before:border-border before:bg-(--step) lg:before:inset-x-auto lg:before:inset-y-0 lg:before:left-0 lg:before:h-auto lg:before:w-2 lg:before:border-r-2 lg:before:border-b-0",
              "max-lg:pt-2 max-[22rem]:gap-1 max-[22rem]:text-xs lg:pl-2",
              "data-[state=active]:border-border data-[state=active]:bg-(--step) data-[state=active]:text-(--step-foreground) data-[state=active]:[--ring:var(--step-foreground)] data-[state=active]:before:hidden",
              !isOpen &&
                "max-lg:data-[state=active]:bg-background max-lg:data-[state=active]:text-foreground max-lg:data-[state=active]:[--ring:var(--ink-blue)] max-lg:data-[state=active]:before:block",
            )}
          >
            <span className="type-display lg:text-xl lg:leading-tight">{index + 1}</span>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <aside
        aria-label="Controls"
        className={cn(
          "relative shrink-0 max-lg:order-2 max-lg:h-[45dvh] max-lg:border-t-2 lg:w-80 lg:border-r-2",
          !isOpen && "max-lg:hidden",
        )}
      >
        {STEPS.map(({ value, panel: Panel }) => (
          <TabsContent
            key={value}
            value={value}
            style={stepColors(value)}
            // relative: keeps hidden labels inside the scroll area, so the page itself never scrolls.
            className="relative h-full scroll-pt-16 overflow-y-auto overscroll-contain"
          >
            <Panel />
          </TabsContent>
        ))}
        <Button
          variant="outline"
          size="icon"
          onClick={close}
          aria-label="Close controls"
          className="absolute top-2.5 right-4 z-30 lg:hidden"
        >
          <XIcon />
        </Button>
      </aside>
    </Tabs>
  );
}
