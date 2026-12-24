"use client";

import { CheckIcon, CopyIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const MESSAGE_SECONDS = 2.5;

type CopyButtonProps = {
  /** Missing while the text isn't ready yet; the button is disabled then. */
  text: string | undefined;
  label: string;
  onCopied: () => void;
};

/** Main action of an export step. Says for a moment whether the copy worked. */
export function CopyButton({ text, label, onCopied }: CopyButtonProps) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), MESSAGE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    if (!text) return;
    try {
      // Fails without permission, and is missing altogether on pages without https.
      await navigator.clipboard.writeText(text);
      setResult("copied");
      onCopied();
    } catch {
      setResult("failed");
    }
  };

  return (
    <div className="relative flex">
      <Button onClick={copy} disabled={!text} className="min-w-36">
        {result === "copied" && <CheckIcon weight="bold" data-icon="inline-start" />}
        {result === "failed" && <WarningCircleIcon weight="bold" data-icon="inline-start" />}
        {!result && <CopyIcon data-icon="inline-start" />}
        {result === "copied" ? "Copied" : result === "failed" ? "Copy failed" : label}
      </Button>
      <span role="status" className="sr-only">
        {result === "copied" && "Copied"}
        {result === "failed" && "Copy failed. Select the text and copy it by hand."}
      </span>
    </div>
  );
}
