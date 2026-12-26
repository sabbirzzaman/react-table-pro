"use client";

import {
  BracketsCurlyIcon,
  CloudArrowDownIcon,
  DatabaseIcon,
  WarningCircleIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toggleVariants } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { API_EXAMPLES } from "../../config";
import { SAMPLE_DATASETS, SAMPLE_DATASET_IDS } from "../../data/samples";
import { areColumnsEdited } from "../../lib/columns";
import { previewValue } from "../../lib/format-value";
import { getSampleValue } from "../../lib/object-paths";
import { useAppearanceStore } from "../../store/use-appearance-store";
import { useColumnsStore } from "../../store/use-columns-store";
import { describeSource, useDataStore } from "../../store/use-data-store";
import { openSettings } from "../../store/use-panel-store";
import type { DataSource, LoadError } from "../../types";
import { ControlSection } from "../controls/control-section";
import { SwitchControl } from "../controls/switch-control";
import { PanelHeader } from "./panel-header";

type SourceType = DataSource["type"];

const SOURCES: {
  value: SourceType;
  label: string;
  description: string;
  icon: typeof DatabaseIcon;
}[] = [
  {
    value: "sample",
    label: "Sample",
    description: "Ready-made rows to design with.",
    icon: DatabaseIcon,
  },
  {
    value: "api",
    label: "From an API",
    description: "Fetches rows from a web address. The exported example does too.",
    icon: CloudArrowDownIcon,
  },
  {
    value: "json",
    label: "Paste JSON",
    description: "Your own rows, copied from anywhere. They stay in this browser.",
    icon: BracketsCurlyIcon,
  },
];

export function DataPanel() {
  const loadedType = useDataStore((state) => state.source.type);
  // Until the user picks one, follow the loaded data: saved data arrives after the first render.
  const [pickedType, setPickedType] = useState<SourceType | null>(null);
  const type = pickedType ?? loadedType;

  return (
    <div className="flex flex-col">
      <DataPanelHeader />

      <ControlSection id="data/load" title="Load data" defaultOpen>
        <div className="space-y-2">
          <ToggleGroup
            type="single"
            variant="outline"
            value={type}
            onValueChange={(next) => next && setPickedType(next as SourceType)}
            aria-label="Where the data comes from"
            className="grid w-full grid-cols-3"
          >
            {SOURCES.map(({ value, label, icon: Icon }) => (
              <ToggleGroupItem
                key={value}
                value={value}
                className="h-auto flex-col gap-1.5 px-1 py-2.5"
              >
                <Icon className="size-5" />
                <span className="text-xs">{label}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="text-xs text-muted-foreground">
            {SOURCES.find((source) => source.value === type)?.description}
          </p>
        </div>

        <ReplacesColumnsNote />

        {type === "sample" && <SampleSourceForm />}
        {type === "api" && (
          <>
            <ApiSourceForm />
            <ApiPagingFields />
          </>
        )}
        {type === "json" && <JsonSourceForm />}
      </ControlSection>

      <ControlSection id="data/keys" title="What's loaded" defaultOpen>
        <LoadedKeys />
      </ControlSection>
    </div>
  );
}

function DataPanelHeader() {
  const source = useDataStore((state) => state.source);
  const rowCount = useDataStore((state) => state.rows.length);

  const label = source.type === "json" ? "Pasted JSON" : describeSource(source);

  return <PanelHeader title="Data" description={`${label}, ${countLabel(rowCount, "row")}`} />;
}

const countLabel = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** Said before the click. Louder once there are column changes to lose. */
function ReplacesColumnsNote() {
  const columns = useColumnsStore((state) => state.columns);
  const rows = useDataStore((state) => state.rows);
  const isEdited = useMemo(() => areColumnsEdited(columns, rows), [columns, rows]);

  if (!isEdited) {
    return (
      <p className="text-xs text-muted-foreground">
        New data brings its own columns. Style and footer stay as they are.
      </p>
    );
  }
  return (
    <p className="flex gap-2 border-2 bg-(--ink-yellow) px-3 py-2 text-xs text-(--step-style-foreground)">
      <WarningIcon size={16} weight="bold" className="shrink-0" aria-hidden />
      <span>
        <strong className="font-semibold">You changed the columns.</strong> Loading new data
        replaces them, including those changes.
      </span>
    </p>
  );
}

const LISTED_KEYS = 8;

function LoadedKeys() {
  const source = useDataStore((state) => state.source);
  const rows = useDataStore((state) => state.rows);
  const keys = useDataStore((state) => state.keys);

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {countLabel(rows.length, "row")} with {countLabel(keys.length, "key")}
        {source.type !== "sample" && source.dataPath && (
          <>
            , found at <code className="font-mono text-foreground">{source.dataPath}</code>
          </>
        )}
        . Each key can be a column.
      </p>
      <dl className="border-2">
        {keys.slice(0, LISTED_KEYS).map((key) => (
          <div
            key={key}
            className="flex justify-between gap-3 border-border/25 px-2.5 py-1 text-xs not-last:border-b"
          >
            <dt className="min-w-0 truncate font-mono">{key}</dt>
            <dd className="max-w-1/2 shrink-0 truncate text-muted-foreground">
              {previewValue(getSampleValue(rows, key)) || "empty"}
            </dd>
          </div>
        ))}
      </dl>
      {keys.length > LISTED_KEYS && (
        <p className="text-xs text-muted-foreground">
          And {keys.length - LISTED_KEYS} more. Add them under Columns.
        </p>
      )}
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
            // Loading it again would only throw away column changes.
            onClick={() => !isActive && loadSample(id)}
            aria-pressed={isActive}
            className={cn(
              toggleVariants({ variant: "outline" }),
              "h-auto w-full justify-between px-3 py-2.5 text-left font-normal whitespace-normal",
            )}
          >
            <span>
              <span className="block text-sm font-semibold">{dataset.label}</span>
              <span className="block text-xs text-muted-foreground">{dataset.description}</span>
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {dataset.rows.length} rows
            </span>
          </button>
        );
      })}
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
  const load = (path: string) => fetchFromApi(url.trim(), path);

  return (
    <form
      className="space-y-4"
      // The browser's own message bubbles don't say how to fix the address.
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        load(dataPath);
      }}
    >
      <div className="space-y-2">
        <Label htmlFor={urlId}>Web address</Label>
        <Input
          id={urlId}
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://api.example.com/users"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={pathId}>Data path (optional)</Label>
        <Input
          id={pathId}
          value={dataPath}
          onChange={(event) => setDataPath(event.target.value)}
          placeholder="data.items"
          className="font-mono"
        />
        <p className="text-xs text-muted-foreground">
          Where the rows are in the response. Leave it empty to find them automatically.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={!url.trim() || isLoading}>
        <CloudArrowDownIcon data-icon="inline-start" />
        {isLoading ? "Loading..." : "Load data"}
      </Button>

      {status.state === "error" && (
        <LoadErrorMessage error={status.error}>
          {status.error.suggestedPath !== undefined && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const path = status.error.suggestedPath ?? "";
                setDataPath(path);
                load(path);
              }}
            >
              {status.error.suggestedPath
                ? `Use "${status.error.suggestedPath}"`
                : "Clear the path"}
            </Button>
          )}
        </LoadErrorMessage>
      )}

      <div className="space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground">Or fill in an example</p>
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

/** About the API that is loaded now, so it changes the exported example without loading again. */
function ApiPagingFields() {
  const source = useDataStore((state) => state.source);
  const rowCount = useDataStore((state) => state.rows.length);
  const setPaging = useDataStore((state) => state.setPaging);
  const hasPages = useAppearanceStore((state) => state.appearance.pagination);
  const hasSearch = useAppearanceStore((state) => state.appearance.search);
  const totalId = useId();

  if (source.type !== "api") return null;
  const { paging, totals = [] } = source;
  const totalPaths = totals.map((keys) => keys.join("."));

  return (
    <div className="space-y-4 border-t-2 pt-5">
      <SwitchControl
        label="The API sends one page at a time"
        description={`The exported example then asks ${describeSource(source)} for each page${hasSearch ? ", sort and search" : " and each sort"}.`}
        checked={!!paging}
        onChange={(isPaged) => setPaging(isPaged ? { totalPath: totalPaths[0] ?? "" } : null)}
      />

      {paging && !hasPages && (
        <div className="space-y-2 border-2 bg-(--ink-yellow) px-3 py-2.5 text-xs text-(--step-style-foreground)">
          <p>
            <strong className="font-semibold">Pages are off in the footer.</strong> Until you turn
            them on, the exported example loads everything at once.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-foreground"
            onClick={() => openSettings("footer/pagination", { focus: true })}
          >
            Open Pagination
          </Button>
        </div>
      )}

      {paging && hasPages && (
        <>
          <div className="space-y-2">
            <Label htmlFor={totalId}>Path to the total</Label>
            <Input
              id={totalId}
              value={paging.totalPath}
              onChange={(event) => setPaging({ totalPath: event.target.value.trim() })}
              placeholder="meta.total"
              className="font-mono"
            />
            {totalPaths.some((path) => path !== paging.totalPath) && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                Found in the response:
                {totalPaths.map((path) => (
                  <Button
                    key={path}
                    type="button"
                    variant="outline"
                    size="xs"
                    className="font-mono"
                    onClick={() => setPaging({ totalPath: path })}
                  >
                    {path}
                  </Button>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Where the response says how many rows there are on all pages together. Leave it empty
              if the API sends an <code className="font-mono">X-Total-Count</code> header.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            The preview only pages through the {countLabel(rowCount, "loaded row")}. It doesn&apos;t
            ask the API for more.
          </p>
        </>
      )}
    </div>
  );
}

const JSON_PLACEHOLDER = `[
  { "id": 1, "name": "Ada Lovelace", "role": "Admin" },
  { "id": 2, "name": "Alan Turing", "role": "Editor" }
]`;

function JsonSourceForm() {
  const importJson = useDataStore((state) => state.importJson);
  const [text, setText] = useState("");
  const [error, setError] = useState<LoadError | null>(null);
  const id = useId();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(importJson(text));
      }}
    >
      <div className="space-y-2">
        <Label htmlFor={id}>Your rows</Label>
        <Textarea
          id={id}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError(null);
          }}
          placeholder={JSON_PLACEHOLDER}
          spellCheck={false}
          rows={10}
          className="max-h-80 font-mono text-xs"
        />
      </div>

      <Button type="submit" className="w-full" disabled={!text.trim()}>
        <BracketsCurlyIcon data-icon="inline-start" />
        Load data
      </Button>

      {error && <LoadErrorMessage error={error} />}
    </form>
  );
}

/** What went wrong, how to fix it, and optionally a button that does. */
function LoadErrorMessage({ error, children }: { error: LoadError; children?: ReactNode }) {
  return (
    <div role="alert" className="flex gap-2 border-2 border-destructive px-3 py-2.5 text-xs">
      <WarningCircleIcon
        size={16}
        weight="bold"
        className="shrink-0 text-destructive"
        aria-hidden
      />
      <div className="min-w-0 space-y-2 wrap-break-word">
        <p>
          <strong className="block font-semibold text-destructive">{error.message}</strong>
          {error.fix}
        </p>
        {children}
      </div>
    </div>
  );
}
