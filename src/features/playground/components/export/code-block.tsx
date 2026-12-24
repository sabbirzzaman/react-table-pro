"use client";

import { useEffect, useState } from "react";
import type { HighlighterCore } from "shiki/core";

import type { ExportLanguage } from "@/features/code-export";

let highlighterPromise: Promise<HighlighterCore> | null = null;

/** Loads Shiki once, with only the languages and theme we need. */
function getHighlighter() {
  highlighterPromise ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
    createHighlighterCore({
      themes: [
        import("shiki/themes/github-light-high-contrast.mjs"),
        import("shiki/themes/github-dark-default.mjs"),
      ],
      langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/jsx.mjs")],
      engine: createJavaScriptRegexEngine(),
    }),
  );
  // Forget a failed load, so the next code block tries again.
  highlighterPromise.catch(() => (highlighterPromise = null));
  return highlighterPromise;
}

export function CodeBlock({ code, language }: { code: string; language: ExportLanguage }) {
  const [highlighted, setHighlighted] = useState<{ code: string; html: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getHighlighter()
      .then((highlighter) => {
        if (cancelled) return;
        // Both themes in one pass: light colors inline, dark ones as --shiki-dark vars.
        const html = highlighter.codeToHtml(code, {
          lang: language,
          themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
        });
        setHighlighted({ code, html });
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
