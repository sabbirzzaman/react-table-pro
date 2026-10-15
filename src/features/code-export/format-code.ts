import type { ExportLanguage } from "./types";

const PRETTIER_OPTIONS = { printWidth: 100, trailingComma: "all", semi: true } as const;

/**
 * Formats generated TSX, or converts it to JSX first.
 * Prettier and Sucrase are loaded on demand — they're only needed in the export dialog.
 */
export async function formatCode(tsx: string, language: ExportLanguage): Promise<string> {
  const [prettier, estree] = await Promise.all([
    import("prettier/standalone"),
    import("prettier/plugins/estree"),
  ]);

  if (language === "tsx") {
    const typescript = await import("prettier/plugins/typescript");
    return prettier.format(tsx, {
      ...PRETTIER_OPTIONS,
      parser: "typescript",
      plugins: [typescript, estree],
    });
  }

  const [{ transform }, babel] = await Promise.all([
    import("sucrase"),
    import("prettier/plugins/babel"),
  ]);

  const jsx = transform(tsx, {
    transforms: ["typescript", "jsx"],
    jsxRuntime: "preserve",
    disableESTransforms: true,
  })
    .code // Lint comments that only made sense for TypeScript.
    .replace(/^\s*\/\/ eslint-disable-next-line @typescript-eslint.*$/gm, "");

  return prettier.format(jsx, { ...PRETTIER_OPTIONS, parser: "babel", plugins: [babel, estree] });
}
