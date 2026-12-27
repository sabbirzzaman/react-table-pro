"use client";

import {
  ArrowClockwiseIcon,
  CheckIcon,
  CodeIcon,
  DownloadSimpleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type ExportFile,
  type ExportLanguage,
  formatInWorker,
  generateFiles,
  hasPagedExample,
  warmUpExport,
} from "@/features/code-export";

import { useAppearanceStore } from "../../store/use-appearance-store";
import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import { setExportChoices, useExportStore } from "../../store/use-export-store";
import { SwitchControl } from "../controls/switch-control";
import { CodeBlock } from "./code-block";
import { CopyButton } from "./copy-button";

const PACKAGES = "@tanstack/react-table @phosphor-icons/react";

const INSTALL_COMMANDS = {
  pnpm: `pnpm add ${PACKAGES} && pnpm dlx shadcn@latest add table`,
  npm: `npm install ${PACKAGES} && npx shadcn@latest add table`,
  yarn: `yarn add ${PACKAGES} && yarn dlx shadcn@latest add table`,
  bun: `bun add ${PACKAGES} && bunx --bun shadcn@latest add table`,
};

type PackageManager = keyof typeof INSTALL_COMMANDS;

type Generated =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; files: ExportFile[]; urlState: boolean; columnsFile: boolean };

const STEP_COUNTS = ["Three", "Four", "Five"];

export function ExportDialog() {
  // Kept here so the choices are still there when the dialog opens again.
  const [language, setLanguage] = useState<ExportLanguage>("tsx");
  const [packageManager, setPackageManager] = useState<PackageManager>("pnpm");
  const { urlState, columnsFile } = useExportStore();
  useWarmUp();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <CodeIcon data-icon="inline-start" className="max-[22rem]:hidden" />
          <span>
            Export<span className="max-sm:sr-only"> code</span>
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[min(90dvh,820px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
        <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b-2 px-5 py-4 pr-14">
          <div className="space-y-1">
            <DialogTitle className="text-xl leading-tight type-display">Export code</DialogTitle>
            <DialogDescription>
              {STEP_COUNTS[Number(urlState) + Number(columnsFile)]} steps to put this table in your
              project.
            </DialogDescription>
          </div>
          <Choice
            label="Language"
            value={language}
            onChange={setLanguage}
            options={[
              ["tsx", "TypeScript"],
              ["jsx", "JavaScript"],
            ]}
          />
        </DialogHeader>
        {/* A new language starts over: new files, no steps done yet. */}
        <ExportSteps
          key={language}
          language={language}
          packageManager={packageManager}
          onPackageManagerChange={setPackageManager}
        />
      </DialogContent>
    </Dialog>
  );
}

type ExportStepsProps = {
  language: ExportLanguage;
  packageManager: PackageManager;
  onPackageManagerChange: (packageManager: PackageManager) => void;
};

/** Mounted only while the dialog is open, so code is generated on demand. */
function ExportSteps({ language, packageManager, onPackageManagerChange }: ExportStepsProps) {
  const [generated, retry] = useGeneratedFiles(language);
  const [chosenFile, setShownFile] = useState<ExportFile["id"]>("table");
  const [done, setDone] = useState({
    install: "",
    table: false,
    urlState: false,
    columns: false,
    example: false,
  });

  const { urlState, columnsFile } = useExportStore();
  const hasPages = useAppearanceStore((state) => state.appearance.pagination);
  const hasSearch = useAppearanceStore((state) => state.appearance.search);
  const hasFilters = useColumnsStore((state) =>
    state.columns.some((column) => column.filter !== "none"),
  );
  const isPaged = hasPagedExample(
    useAppearanceStore((state) => state.appearance),
    useDataStore((state) => state.source),
  );

  const files = generated.state === "ready" ? generated.files : [];
  const getFile = (id: ExportFile["id"]) => files.find((file) => file.id === id);
  const isOff =
    (chosenFile === "urlState" && !urlState) || (chosenFile === "columns" && !columnsFile);
  const shownFile = isOff ? "example" : chosenFile;
  const shown = getFile(shownFile);
  const hookName = `use-table-url-state.${language === "tsx" ? "ts" : "js"}`;
  const command = INSTALL_COMMANDS[packageManager];

  return (
    <div className="min-h-0 flex-1 max-md:overflow-y-auto md:grid md:grid-cols-[21rem_minmax(0,1fr)] lg:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="max-md:border-b-2 md:min-h-0 md:overflow-y-auto md:border-r-2">
        <div className="space-y-4 border-b-2 px-5 py-4">
          <SwitchControl
            label={`Keep ${listParts({ hasPages, hasSearch, hasFilters })} in the link`}
            description="A refresh or a shared link then opens the same view. Adds one file."
            checked={urlState}
            onChange={(checked) => {
              setExportChoices({ urlState: checked });
              // This file is a different one now.
              setDone((steps) => ({ ...steps, urlState: false, example: false }));
            }}
          />
          <SwitchControl
            label="Put the columns in their own file"
            description="Then more than one table can use them. Adds one file."
            checked={columnsFile}
            onChange={(checked) => {
              setExportChoices({ columnsFile: checked });
              setDone((steps) => ({ ...steps, columns: false, example: false }));
            }}
          />
        </div>
        <ol className="divide-y-2">
          <Step number={1} title="Install the packages" isDone={done.install === command}>
            <Choice
              label="Package manager"
              value={packageManager}
              onChange={onPackageManagerChange}
              options={[
                ["pnpm", "pnpm"],
                ["npm", "npm"],
                ["yarn", "yarn"],
                ["bun", "bun"],
              ]}
            />
            <code className="block border-2 bg-muted px-3 py-2 font-mono text-xs leading-relaxed wrap-break-word">
              {command}
            </code>
            <p className="text-xs text-muted-foreground">
              Run it in your project folder. Needs Tailwind CSS v4 and shadcn/ui. If you don&apos;t
              have shadcn/ui yet, run <Code>npx shadcn@latest init</Code> first.
            </p>
            <CopyButton
              text={command}
              label="Copy command"
              onCopied={() => setDone((steps) => ({ ...steps, install: command }))}
            />
          </Step>

          <Step number={2} title="Add the table" isDone={done.table}>
            <p>
              Save it as <Code>components/data-table.{language}</Code>
            </p>
            <p className="text-xs text-muted-foreground">
              The reusable table with your style. If your project has a <Code>src</Code> folder, put{" "}
              <Code>components</Code> inside it.
            </p>
            <FileActions
              file={getFile("table")}
              onDone={() => {
                setDone((steps) => ({ ...steps, table: true }));
                setShownFile("table");
              }}
            />
          </Step>

          {urlState && (
            <Step number={3} title="Add the hook for the link" isDone={done.urlState}>
              <p>
                Save it as <Code>hooks/{hookName}</Code>
              </p>
              <p className="text-xs text-muted-foreground">
                It goes next to <Code>components</Code>. The example uses it, and so can your other
                tables.
              </p>
              <FileActions
                file={getFile("urlState")}
                onDone={() => {
                  setDone((steps) => ({ ...steps, urlState: true }));
                  setShownFile("urlState");
                }}
              />
            </Step>
          )}

          {columnsFile && (
            <Step number={urlState ? 4 : 3} title="Add the columns" isDone={done.columns}>
              <p>
                Save it as <Code>components/columns.{language}</Code>
              </p>
              <p className="text-xs text-muted-foreground">
                {language === "tsx" ? "The type of a row and your columns" : "Your columns"}, for
                every table with the same rows. If you rename the file, change the import in the
                example too.
              </p>
              <FileActions
                file={getFile("columns")}
                onDone={() => {
                  setDone((steps) => ({ ...steps, columns: true }));
                  setShownFile("columns");
                }}
              />
            </Step>
          )}

          <Step
            number={3 + Number(urlState) + Number(columnsFile)}
            title="Add the example"
            isDone={done.example}
          >
            <p>
              Save it as <Code>components/example-table.{language}</Code>
            </p>
            <p className="text-xs text-muted-foreground">
              {columnsFile ? "Your data, with the columns" : "Your columns and data"}. Import{" "}
              <Code>ExampleTable</Code> from this file and put <Code>{"<ExampleTable />"}</Code> on
              any page.
            </p>
            {isPaged && (
              <p className="text-xs">
                <strong className="font-semibold">
                  Check the names in <Code>buildUrl</Code>.
                </strong>{" "}
                Every API has its own for{" "}
                {joinParts([
                  "the page",
                  "the page size",
                  "the sort",
                  hasSearch && "the search",
                  hasFilters && "the filters",
                ])}
                .
              </p>
            )}
            <FileActions
              file={getFile("example")}
              onDone={() => {
                setDone((steps) => ({ ...steps, example: true }));
                setShownFile("example");
              }}
            />
          </Step>
        </ol>
      </div>

      <div className="flex min-w-0 flex-col md:min-h-0">
        {generated.state === "error" ? (
          <GenerateError onRetry={retry} />
        ) : (
          <>
            {/* Four names are too wide for a phone, so this row scrolls by itself. */}
            <div className="overflow-x-auto border-b-2 px-5 py-3">
              <Choice
                label="File to show"
                value={shownFile}
                onChange={setShownFile}
                options={[
                  ["table", `data-table.${language}`],
                  ...(urlState ? [["urlState", hookName] as const] : []),
                  ...(columnsFile ? [["columns", `columns.${language}`] as const] : []),
                  ["example", `example-table.${language}`],
                ]}
              />
            </div>
            {/* Focusable, so the keyboard can scroll it. A new key starts at the top. */}
            <div
              key={shownFile}
              role="region"
              aria-label="Code"
              tabIndex={0}
              className="min-h-0 flex-1 overflow-auto focus-ring -outline-offset-2!"
            >
              {shown ? (
                <CodeBlock code={shown.code} language={language} />
              ) : (
                <p className="p-5 text-sm text-muted-foreground">Generating the code...</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Gets the export ready while the page has nothing else to do, so it opens without a wait. */
function useWarmUp() {
  useEffect(() => {
    // Safari doesn't have requestIdleCallback.
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(warmUpExport, 2000);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(warmUpExport);
    return () => cancelIdleCallback(idle);
  }, []);
}

/** The exported files for the current design, and a function to try again after an error. */
function useGeneratedFiles(language: ExportLanguage): [Generated, retry: () => void] {
  const appearance = useAppearanceStore((state) => state.appearance);
  const columns = useColumnsStore((state) => state.columns);
  const rows = useDataStore((state) => state.rows);
  const source = useDataStore((state) => state.source);
  const { urlState, columnsFile } = useExportStore();

  const [generated, setGenerated] = useState<Generated>({ state: "loading" });
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const input = { appearance, columns, rows, source, urlState, columnsFile };
    generateFiles(input, language, formatInWorker).then(
      (files) => {
        if (!cancelled) setGenerated({ state: "ready", files, urlState, columnsFile });
      },
      (error: unknown) => {
        console.error("Generating the export failed", error);
        if (!cancelled) setGenerated({ state: "error" });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [appearance, columns, rows, source, urlState, columnsFile, language, attempt]);

  const retry = () => {
    setGenerated({ state: "loading" });
    setAttempt((count) => count + 1);
  };

  // The switches can change while the dialog is open. Never offer the files from before that.
  const isOld =
    generated.state === "ready" &&
    (generated.urlState !== urlState || generated.columnsFile !== columnsFile);
  return [isOld ? { state: "loading" } : generated, retry];
}

/** ["page", "sort", "search"] → "page, sort and search". Skips what isn't there. */
function joinParts(parts: (string | false)[]) {
  const names = parts.filter((part) => part !== false);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
}

type LinkParts = { hasPages: boolean; hasSearch: boolean; hasFilters: boolean };

/** What the link can hold: "page, sort, search and filters", or less if the table has less. */
function listParts({ hasPages, hasSearch, hasFilters }: LinkParts) {
  if (!hasPages && !hasSearch && !hasFilters) return "the sort";
  return joinParts([hasPages && "page", "sort", hasSearch && "search", hasFilters && "filters"]);
}

type StepProps = { number: number; title: string; isDone: boolean; children: ReactNode };

function Step({ number, title, isDone, children }: StepProps) {
  return (
    <li className="space-y-3 px-5 py-5">
      <h3 className="flex items-center gap-3 text-base font-semibold">
        <span
          data-done={isDone}
          className="grid size-7 shrink-0 place-items-center border-2 text-sm type-display data-[done=true]:border-primary data-[done=true]:bg-primary data-[done=true]:text-primary-foreground"
        >
          {isDone ? <CheckIcon size={16} weight="bold" aria-label="Done" /> : number}
        </span>
        {title}
      </h3>
      {children}
    </li>
  );
}

type FileActionsProps = {
  file: ExportFile | undefined;
  /** The file was copied or downloaded. */
  onDone: () => void;
};

function FileActions({ file, onDone }: FileActionsProps) {
  const download = () => {
    if (!file) return;
    downloadFile(file);
    onDone();
  };

  return (
    <div className="flex flex-wrap gap-2.5">
      <CopyButton text={file?.code} label="Copy file" onCopied={onDone} />
      <Button variant="outline" disabled={!file} onClick={download}>
        <DownloadSimpleIcon data-icon="inline-start" />
        Download
      </Button>
    </div>
  );
}

function GenerateError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="m-5 flex gap-3 border-2 border-destructive p-4 text-sm">
      <WarningCircleIcon
        size={20}
        weight="bold"
        className="shrink-0 text-destructive"
        aria-hidden
      />
      <div className="space-y-3">
        <p>
          <strong className="block font-semibold text-destructive">
            The code couldn&apos;t be generated
          </strong>
          Check your internet connection and try again. If that doesn&apos;t help, reload the page.
          Your design is saved.
        </p>
        <Button variant="outline" onClick={onRetry}>
          <ArrowClockwiseIcon data-icon="inline-start" />
          Try again
        </Button>
      </div>
    </div>
  );
}

type ChoiceProps<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  /** Pairs of a value and its label. */
  options: readonly (readonly [T, string])[];
};

/** Small segmented control. One option is always selected. */
function Choice<T extends string>({ label, value, onChange, options }: ChoiceProps<T>) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      aria-label={label}
      value={value}
      onValueChange={(next) => next && onChange(next as T)}
    >
      {options.map(([option, name]) => (
        <ToggleGroupItem key={option} value={option}>
          {name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="font-mono font-medium wrap-break-word text-foreground">{children}</code>;
}

function downloadFile(file: ExportFile) {
  const url = URL.createObjectURL(new Blob([file.code], { type: "text/plain" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: file.name });
  link.click();
  URL.revokeObjectURL(url);
}
