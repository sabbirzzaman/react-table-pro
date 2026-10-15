"use client";

import {
  BracketsCurlyIcon,
  CheckCircleIcon,
  CloudArrowDownIcon,
  DatabaseIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { API_EXAMPLES } from "../../config";
import { SAMPLE_DATASETS, SAMPLE_DATASET_IDS } from "../../data/samples";
import { useDataStore } from "../../store/use-data-store";
import type { DataSource } from "../../types";
import { ControlSection } from "../controls/control-section";

type SourceType = DataSource["type"];

const SOURCE_TABS: { value: SourceType; label: string; icon: typeof DatabaseIcon }[] = [
  { value: "sample", label: "Sample", icon: DatabaseIcon },
  { value: "api", label: "API", icon: CloudArrowDownIcon },
  { value: "json", label: "JSON", icon: BracketsCurlyIcon },
];

export function DataPanel() {
  const source = useDataStore((state) => state.source);
  const [sourceType, setSourceType] = useState<SourceType>(source.type);

  return (
    <div className="flex flex-col">
      <CurrentDataSummary />

      <ControlSection title="Load data from">
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={sourceType}
          onValueChange={(next) => next && setSourceType(next as SourceType)}
          className="w-full"
        >
          {SOURCE_TABS.map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem key={value} value={value} className="flex-1">
              <Icon data-icon="inline-start" />
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {sourceType === "sample" && <SampleSourceForm />}
        {sourceType === "api" && <ApiSourceForm />}
        {sourceType === "json" && <JsonSourceForm />}
      </ControlSection>
    </div>
  );
}

function CurrentDataSummary() {
  const source = useDataStore((state) => state.source);
  const rowCount = useDataStore((state) => state.rows.length);
  const keyCount = useDataStore((state) => state.keys.length);

  const label =
    source.type === "sample"
      ? `${SAMPLE_DATASETS[source.datasetId].label} sample`
      : source.type === "api"
        ? new URL(source.url).host
        : "Pasted JSON";

  return (
    <div className="border-b px-5 py-3">
      <h2 className="text-sm font-semibold">Data</h2>
      <p className="truncate text-xs text-muted-foreground">
        {label} · {rowCount} rows · {keyCount} keys
      </p>
    </div>
  );
}

function SampleSourceForm() {
  const source = useDataStore((state) => state.source);
  const loadSample = useDataStore((state) => state.loadSample);

  return (
    <div className="space-y-2">
      {SAMPLE_DATASET_IDS.map((id) => {
        const dataset = SAMPLE_DATASETS[id];
        const isActive = source.type === "sample" && source.datasetId === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => loadSample(id)}
            className={cn(
              "flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors hover:bg-muted/60",
              isActive && "border-primary bg-primary/5",
            )}
          >
            <span>
              <span className={cn("block text-sm font-medium", isActive && "text-primary")}>
                {dataset.label}
              </span>
              <span className="block text-xs text-muted-foreground">{dataset.description}</span>
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {dataset.rows.length} rows
            </span>
          </button>
        );
      })}
      <p className="text-xs text-muted-foreground">
        Loading data regenerates the columns from its keys.
      </p>
    </div>
  );
}

function ApiSourceForm() {
  const source = useDataStore((state) => state.source);
  const status = useDataStore((state) => state.apiStatus);
  const fetchFromApi = useDataStore((state) => state.fetchFromApi);

  const [url, setUrl] = useState(source.type === "api" ? source.url : "");
  const [dataPath, setDataPath] = useState(source.type === "api" ? source.dataPath : "");
  const urlId = useId();
  const pathId = useId();

  const isLoading = status.state === "loading";
  const isValidUrl = URL.canParse(url) && /^https?:/.test(url);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (isValidUrl) fetchFromApi(url, dataPath);
      }}
    >
      <div className="space-y-2">
        <Label htmlFor={urlId}>Endpoint URL</Label>
        <Input
          id={urlId}
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://api.example.com/users"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={pathId}>Data path</Label>
        <Input
          id={pathId}
          value={dataPath}
          onChange={(event) => setDataPath(event.target.value)}
          placeholder="Auto-detect (e.g. data.items)"
          className="font-mono"
        />
        <p className="text-xs text-muted-foreground">
          Where the array lives in the response. Leave empty to find it automatically.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={!isValidUrl || isLoading}>
        <CloudArrowDownIcon data-icon="inline-start" />
        {isLoading ? "Fetching..." : "Fetch data"}
      </Button>

      {status.state === "error" && <StatusMessage tone="error">{status.message}</StatusMessage>}
      {status.state === "success" && source.type === "api" && (
        <StatusMessage tone="success">
          Loaded from <code className="font-mono">{source.dataPath || "response root"}</code>.
        </StatusMessage>
      )}

      <div className="space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground">Try an example</p>
        <div className="flex flex-wrap gap-1.5">
          {API_EXAMPLES.map((example) => (
            <Button
              key={example.url}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                setUrl(example.url);
                setDataPath(example.dataPath);
              }}
            >
              {example.label}
            </Button>
          ))}
        </div>
      </div>
    </form>
  );
}

const JSON_PLACEHOLDER = `[
  { "id": 1, "name": "Ada Lovelace", "role": "Admin" },
  { "id": 2, "name": "Alan Turing", "role": "Editor" }
]`;

function JsonSourceForm() {
  const importJson = useDataStore((state) => state.importJson);
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ tone: "error" | "success"; message: string } | null>(null);
  const id = useId();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const error = importJson(text);
        setResult(
          error
            ? { tone: "error", message: error }
            : { tone: "success", message: "Imported. Columns were generated from your data." },
        );
      }}
    >
      <div className="space-y-2">
        <Label htmlFor={id}>Paste an array of objects</Label>
        <Textarea
          id={id}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setResult(null);
          }}
          placeholder={JSON_PLACEHOLDER}
          spellCheck={false}
          rows={10}
          className="max-h-80 font-mono text-xs"
        />
      </div>

      <Button type="submit" className="w-full" disabled={!text.trim()}>
        <BracketsCurlyIcon data-icon="inline-start" />
        Import JSON
      </Button>

      {result && <StatusMessage tone={result.tone}>{result.message}</StatusMessage>}
    </form>
  );
}

function StatusMessage({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const Icon = tone === "error" ? WarningCircleIcon : CheckCircleIcon;

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-2 rounded-md px-3 py-2 text-xs",
        tone === "error"
          ? "bg-destructive/10 text-destructive"
          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      )}
    >
      <Icon size={16} className="shrink-0" />
      <span>{children}</span>
    </p>
  );
}
