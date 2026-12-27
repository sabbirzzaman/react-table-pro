import { defaultAppearance } from "@/components/data-table";
import { createWorkerCall } from "@/lib/worker-call";

import { renderDataTable } from "./templates/data-table-template";
import type { CodeInput } from "./types";

// Two workers, so getting the colors ready never delays the code itself.
const callFormatter = createWorkerCall<CodeInput, string>(
  () => new Worker(new URL("./format-code.worker.ts", import.meta.url), { type: "module" }),
);
const callHighlighter = createWorkerCall<CodeInput, string>(
  () => new Worker(new URL("./highlight-code.worker.ts", import.meta.url), { type: "module" }),
);

/** Same as `formatCode`, without freezing the page. */
export const formatInWorker = (code: string, language: CodeInput["language"]) =>
  callFormatter({ code, language });

/** The code as HTML with colors. Shiki escapes the code, so it is safe to inject. */
export const highlightInWorker = (code: string, language: CodeInput["language"]) =>
  callHighlighter({ code, language });

/**
 * Loads both workers and runs them once on a real file, as the first run is by far the
 * slowest. If it fails, nothing is lost: the export itself tries again.
 */
export function warmUpExport() {
  const source = renderDataTable(defaultAppearance, { pinning: false, filters: false });
  formatInWorker(source, "tsx").catch(() => {});
  highlightInWorker(source, "tsx").catch(() => {});
}
