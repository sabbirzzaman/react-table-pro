# React Table Pro

Design a [TanStack Table](https://tanstack.com/table) data table visually, then export the
component as `data-table.tsx` or `data-table.jsx`.

- **Style**: primary color, border color, plain / striped / bordered, sticky header, radius, row and header heights
- **Data**: built-in samples, fetch from your API, or paste a JSON array
- **Columns**: add, reorder, delete; pick the data key (nested keys like `address.city` too), header, alignment, sorting, font, size, weight, color
- **Export**: TypeScript or JavaScript; copy or download `data-table` + an `example-table` wired to your data

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Radix)
- **TanStack Table v9**
- **Zustand** for builder state
- **Phosphor Icons**
- **Shiki** (highlighting), **Sucrase** + **Prettier** (TSX → JSX in the browser)
- ESLint (flat config) + Prettier (with Tailwind class sorting)

## Getting started

```bash
pnpm install
pnpm dev
```

## Scripts

| Script              | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `pnpm dev`          | Start the dev server                                               |
| `pnpm build`        | Production build                                                   |
| `pnpm lint`         | ESLint                                                             |
| `pnpm lint:fix`     | ESLint with auto-fix                                               |
| `pnpm format`       | Format everything with Prettier                                    |
| `pnpm format:check` | Verify formatting (CI)                                             |
| `pnpm typecheck`    | Generate Next route types and run `tsc`                            |
| `pnpm check`        | typecheck + lint + format check — run pre-PR                       |
| `pnpm check:export` | Generate exported code for every sample, then type-check + lint it |

## Project structure

```
src/
├── app/                              # Next.js routes + fonts (thin — just render features)
├── components/
│   ├── data-table/                   # ⭐ The DataTable used by the live preview
│   │   ├── data-table.tsx            #    Markup + TanStack wiring
│   │   ├── data-table-states.tsx     #    Loading / empty states
│   │   ├── appearance.ts             #    Appearance type, CSS vars, class names per slot
│   │   ├── table-features.ts         #    TanStack v9 features, column meta, typed column helper
│   │   └── index.ts
│   └── ui/                           # shadcn/ui primitives (stock)
├── features/
│   ├── playground/                   # The builder dashboard
│   │   ├── components/
│   │   │   ├── controls/             #    Reusable inputs: color, slider, switch, select, variant
│   │   │   ├── sidebar/              #    Tabs: style-panel, data-panel, columns-panel + column-editor
│   │   │   ├── export/               #    Export dialog + highlighted code block
│   │   │   ├── preview-panel.tsx     #    Live <DataTable />
│   │   │   └── playground.tsx        #    Page layout
│   │   ├── data/samples/             #    Built-in datasets
│   │   ├── lib/                      #    Pure helpers: object paths, value formatting, column building
│   │   ├── store/                    #    Zustand: appearance, data, columns
│   │   ├── config.ts                 #    Presets, ranges, fonts, weights, API examples
│   │   └── types.ts                  #    ColumnConfig, DataSource, Row
│   └── code-export/                  # Code generation (no React)
│       ├── templates/                #    data-table + example-table templates (written once, in TSX)
│       ├── infer-row-type.ts         #    Builds the `Row` type from the data
│       ├── format-code.ts            #    Prettier + Sucrase (TSX → JSX)
│       └── generate-files.ts
└── lib/
scripts/check-export.mts              # Fixtures for `pnpm check:export`
```

## How it fits together

```
appearance store ─┐
data store ───────┼─► preview-panel ─► <DataTable />         (live, CSS vars + inline cell styles)
columns store ────┘
        └────────────► code-export ─► data-table.tsx / .jsx   (same class names, Tailwind classes)
                                    ─► example-table.tsx / .jsx
```

- `getTableClasses()` in `appearance.ts` returns the class names for every slot (wrapper, header, row, cell…).
  The preview and the export template both use it, so the exported table matches the preview exactly.
- Appearance values become CSS variables (`--dt-primary`, `--dt-row-height`, …). The exported file
  keeps them in a `theme` object at the top so they're easy to tweak.
- Column typography uses inline styles in the preview (values are dynamic) and Tailwind classes in the
  export (`text-[15px] font-semibold text-[#7c3aed] font-['Inter',sans-serif]`).
- The export templates are written once in TSX. JavaScript output strips the types with Sucrase and
  re-formats with Prettier.

### Adding a new appearance option

1. Add the field to `TableAppearance` and `defaultAppearance` (`appearance.ts`).
2. Expose it as a CSS var in `getAppearanceVars()` or a class in `getTableClasses()`.
3. Add a control in `sidebar/style-panel.tsx` (reuse a component from `controls/`).
4. Run `pnpm check:export` — the export picks it up automatically if it goes through steps 1–2.

### Adding a column option

1. Add the field to `ColumnConfig` (`types.ts`) and its default in `createColumn()` (`lib/columns.ts`).
2. Apply it in `toPreviewColumns()` (preview) and `renderColumn()` / `getCellClassName()` (export template).
3. Add the input in `sidebar/column-editor.tsx`.

## Using the exported component

```tsx
import { DataTable, createDataTableColumnHelper } from "@/components/data-table";

type User = { id: string; name: string; email: string };

const col = createDataTableColumnHelper<User>();
const columns = col.columns([
  col.accessor("name", { header: "Name", meta: { cellClassName: "font-medium" } }),
  col.accessor("email", { header: "Email", meta: { className: "text-right" } }),
]);

<DataTable data={users} columns={columns} isLoading={isLoading} />;
```

Define `columns` at module scope (or memoize them). TanStack v9 recomputes row models when the reference changes.

> **API data in the builder** is fetched from the browser, so the API must allow cross-origin requests (CORS).
