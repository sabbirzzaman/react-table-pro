"use client";

import { ArrowCounterClockwiseIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

import { dismissUndo, useUndoMessage } from "../store/undo";

const UNDO_SECONDS = 12;
const CONFIRMATION_SECONDS = 3;

const isTyping = (target: EventTarget | null) =>
  target instanceof Element && target.closest("input, textarea, [contenteditable]") !== null;

/** Short message with an Undo button, over the bottom of the preview. */
export function UndoMessage() {
  const message = useUndoMessage((state) => state.message);

  return (
    // The status element is always there: screen readers only announce changes inside it.
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center px-4"
    >
      {message && <Message key={message.id} text={message.text} undo={message.undo} />}
    </div>
  );
}

function Message({ text, undo }: { text: string; undo?: () => void }) {
  const [isPaused, setIsPaused] = useState(false);

  // Waits while the pointer or the keyboard focus is on the message.
  useEffect(() => {
    if (isPaused) return;
    const seconds = undo ? UNDO_SECONDS : CONFIRMATION_SECONDS;
    const timer = setTimeout(dismissUndo, seconds * 1000);
    return () => clearTimeout(timer);
  }, [undo, isPaused]);

  // Ctrl+Z / Cmd+Z while there is something to undo. Text fields keep their own undo.
  useEffect(() => {
    if (!undo) return;
    const handleKey = (event: KeyboardEvent) => {
      const isUndoKey =
        (event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === "z";
      if (!isUndoKey || isTyping(event.target)) return;
      event.preventDefault();
      undo();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [undo]);

  return (
    <div
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="pointer-events-auto flex min-h-12 max-w-full animate-in items-center gap-2 border-2 border-background bg-primary py-1 pr-1 pl-4 text-sm text-primary-foreground shadow-[4px_4px_0_0_var(--block)] outline-2 outline-primary duration-150 [--ring:var(--primary-foreground)] slide-in-from-bottom-2 motion-reduce:animate-none"
    >
      <span className="line-clamp-2 min-w-0 pr-2 font-medium wrap-break-word">{text}</span>
      {undo && (
        <Button variant="secondary" size="sm" onClick={undo} title="Undo (Ctrl+Z or Cmd+Z)">
          <ArrowCounterClockwiseIcon data-icon="inline-start" />
          Undo
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={dismissUndo}
        aria-label="Close message"
        className="hover:bg-primary-foreground/20 hover:text-primary-foreground"
      >
        <XIcon />
      </Button>
    </div>
  );
}
