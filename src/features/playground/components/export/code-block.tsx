"use client";

import { useEffect, useState } from "react";

import { type ExportLanguage, highlightInWorker } from "@/features/code-export";

export function CodeBlock({ code, language }: { code: string; language: ExportLanguage }) {
  const [highlighted, setHighlighted] = useState<{ code: string; html: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    highlightInWorker(code, language)
      .then((html) => {
        if (!cancelled) setHighlighted({ code, html });
      })
      .catch(() => {}); // Colors are optional: the plain code stays.
    return () => {
      cancelled = true;
    };
  }, [code, language]);

  // Plain text until Shiki is ready, when it fails, and whenever the code just changed.
  if (highlighted?.code !== code) {
    return <pre className="min-w-max p-4 font-mono text-[13px] leading-relaxed">{code}</pre>;
  }

  return (
    <div
      className="[&_pre]:min-w-max [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-relaxed"
      // Shiki escapes the code, so this HTML is safe to inject.
      dangerouslySetInnerHTML={{ __html: highlighted.html }}
    />
  );
}
