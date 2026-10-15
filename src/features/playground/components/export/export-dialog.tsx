"use client";

import { CheckIcon, CodeIcon, CopyIcon, DownloadSimpleIcon, FileIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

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
import { type ExportFile, type ExportLanguage, generateFiles } from "@/features/code-export";
import { cn } from "@/lib/utils";

import { useAppearanceStore } from "../../store/use-appearance-store";
import { useColumnsStore } from "../../store/use-columns-store";
import { useDataStore } from "../../store/use-data-store";
import { CodeBlock } from "./code-block";

const INSTALL_COMMAND =
  "pnpm add @tanstack/react-table @phosphor-icons/react && pnpm dlx shadcn@latest add table";

export function ExportDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <CodeIcon data-icon="inline-start" />
          Export code
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[min(90dvh,820px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
        <ExportView />
      </DialogContent>
    </Dialog>
  );
}

/** Mounted only while the dialog is open, so code is generated on demand. */
function ExportView() {
  const appearance = useAppearanceStore((state) => state.appearance);
  const columns = useColumnsStore((state) => state.columns);
  const rows = useDataStore((state) => state.rows);
  const source = useDataStore((state) => state.source);

  const [language, setLanguage] = useState<ExportLanguage>("tsx");
  const [files, setFiles] = useState<ExportFile[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    generateFiles({ appearance, columns, rows, source }, language).then((result) => {
      if (!cancelled) setFiles(result);
    });
    return () => {
      cancelled = true;
    };
  }, [appearance, columns, rows, source, language]);

  const activeFile = files?.[activeIndex];

  return (
    <>
      <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b px-5 py-4 pr-12">
        <div className="space-y-1">
          <DialogTitle>Export code</DialogTitle>
          <DialogDescription>Copy or download the files into your project.</DialogDescription>
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={language}
          onValueChange={(next) => next && setLanguage(next as ExportLanguage)}
        >
          <ToggleGroupItem value="tsx">TypeScript</ToggleGroupItem>
          <ToggleGroupItem value="jsx">JavaScript</ToggleGroupItem>
        </ToggleGroup>
      </DialogHeader>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
        <div role="tablist" className="flex gap-1">
          {(files ?? []).map((file, index) => (
            <button
              key={file.name}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground",
                index === activeIndex && "bg-background text-foreground shadow-xs",
              )}
            >
              <FileIcon size={14} />
              {file.name}
            </button>
          ))}
        </div>

        {activeFile && (
          <div className="flex gap-1.5">
            <CopyButton text={activeFile.code} />
            <Button variant="outline" size="sm" onClick={() => downloadFile(activeFile)}>
              <DownloadSimpleIcon data-icon="inline-start" />
              Download
            </Button>
          </div>
        )}
      </div>

      {activeFile && (
        <p className="border-b px-5 py-2 text-xs text-muted-foreground">{activeFile.description}</p>
      )}

      <div className="min-h-0 flex-1 overflow-auto">
        {activeFile ? (
          <CodeBlock code={activeFile.code} language={language} />
        ) : (
          <p className="p-5 text-sm text-muted-foreground">Generating...</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t bg-muted/40 px-5 py-3">
        <span className="text-xs font-medium text-muted-foreground">Install</span>
        <code className="min-w-0 flex-1 truncate rounded-md bg-background px-2 py-1 font-mono text-xs">
          {INSTALL_COMMAND}
        </code>
        <CopyButton text={INSTALL_COMMAND} label="Copy command" />
      </div>
    </>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}
    >
      {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

function downloadFile(file: ExportFile) {
  const url = URL.createObjectURL(new Blob([file.code], { type: "text/plain" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: file.name });
  link.click();
  URL.revokeObjectURL(url);
}
