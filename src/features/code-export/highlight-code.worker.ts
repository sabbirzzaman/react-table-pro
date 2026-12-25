import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

import { answerWorkerCalls } from "@/lib/worker-call";

import type { CodeInput } from "./types";

/** Only the languages and themes we need. */
const highlighterPromise = createHighlighterCore({
  themes: [
    import("shiki/themes/github-light-high-contrast.mjs"),
    import("shiki/themes/github-dark-default.mjs"),
  ],
  langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/jsx.mjs")],
  engine: createJavaScriptRegexEngine(),
});

answerWorkerCalls(async ({ code, language }: CodeInput) => {
  const highlighter = await highlighterPromise;
  // Both themes in one pass: light colors inline, dark ones as --shiki-dark vars.
  return highlighter.codeToHtml(code, {
    lang: language,
    themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
  });
});
