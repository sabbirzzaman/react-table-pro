# React Table Pro

Design a [TanStack Table](https://tanstack.com/table) data table visually, then export the
component as `data-table.tsx` or `data-table.jsx`.

- **Style**: primary, table background, header background, border and header-border colors; plain / striped (odd + even colors) / bordered; sticky header; row hover (fill and/or accent bar); radius, row and header heights
- **Footer**: pagination (rows per page, button style and shape), total text (format and style), footer background
- **Data**: built-in samples, fetch from your API, or paste a JSON array
- **Columns**: add, reorder, delete; pick the data key (nested keys like `address.city` too), header, alignment, sorting, pin left/right (sticky while scrolling sideways, with optional divider and shadow), font, size, weight, color
- **Dashboard theme**: light / dark / system. Table colors follow the theme until you customize them; "Light table" / "Dark table" presets apply a full palette
- **Auto-save**: everything is saved in the browser (localStorage) and restored on reload; ⋯ → Start over resets it
- **Export**: TypeScript or JavaScript; copy or download `data-table` + an `example-table` wired to your data

## Documentation

Full user docs live in the app at **`/docs`** (source: `src/app/docs/page.mdx`): prerequisites,
a guide to every builder control, the `<DataTable />` API, columns, sorting, pagination, pinning,
a migration guide from the old copy-paste DataTable, theming, and troubleshooting. This README
covers working on the project itself.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Radix)
- **TanStack Table v9**
- **Zustand** for builder state
- **Phosphor Icons**
- **next-themes** for the dashboard's light/dark mode
- **Shiki** (highlighting), **Sucrase** + **Prettier** (TSX → JSX in the browser)
- ESLint (flat config) + Prettier (with Tailwind class sorting)

## Getting started

```bash
pnpm install
pnpm dev
```

## Scripts

| Script              | What it does                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`          | Start the dev server                                                                                             |
| `pnpm build`        | Production build                                                                                                 |
| `pnpm lint`         | ESLint                                                                                                           |
| `pnpm lint:fix`     | ESLint with auto-fix                                                                                             |
| `pnpm format`       | Format everything with Prettier                                                                                  |
| `pnpm format:check` | Verify formatting (CI)                                                                                           |
| `pnpm typecheck`    | Generate Next route types and run `tsc`                                                                          |
| `pnpm check`        | typecheck + lint + format check — run pre-PR                                                                     |
| `pnpm check:export` | Generate exported code for every sample and preset (plus the docs' migration example), then type-check + lint it |

## Project structure

```
src/
├── app/                              # Next.js routes + fonts (thin — just render features)
├── components/
│   ├── data-table/                   # ⭐ The DataTable used by the live preview
│   │   ├── data-table.tsx            #    Markup + TanStack wiring
│   │   ├── data-table-states.tsx     #    Loading / empty states
│   │   ├── data-table-footer.tsx     #    Total text + pagination
│   │   ├── pagination.ts             #    Total formats, page-number helper
│   │   ├── pinning.ts                #    Sticky offsets + ordering for pinned columns
│   │   ├── appearance.ts             #    Appearance type, CSS vars, class names per slot
│   │   ├── table-features.ts         #    TanStack v9 features, column meta, typed column helper
│   │   └── index.ts
│   └── ui/                           # shadcn/ui primitives (stock)
├── features/
│   ├── playground/                   # The builder dashboard
│   │   ├── components/
│   │   │   ├── controls/             #    Reusable inputs + appearance-fields (inputs bound to the store)
│   │   │   ├── sidebar/              #    Tabs: style, data, columns (+ column-editor), footer
│   │   │   ├── export/               #    Export dialog + highlighted code block
│   │   │   ├── preview-panel.tsx     #    Live <DataTable />
│   │   │   └── playground.tsx        #    Page layout
│   │   ├── data/samples/             #    Built-in datasets
│   │   ├── lib/                      #    Pure helpers: object paths, value formatting, column building
│   │   ├── store/                    #    Zustand: appearance, data, columns (+ persist.ts for localStorage)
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
  keeps them in a `theme` object at the top so they're easy to tweak. Optional colors fall back to
  another variable (e.g. `"--dt-header-border": "var(--dt-border)"`), and only variables the current
  options use are emitted.
- The exported file only contains what's switched on: no pagination → no pagination feature, state,
  footer or page helper.
- Column typography uses inline styles in the preview (values are dynamic) and Tailwind classes in the
  export (`text-[15px] font-semibold text-[#7c3aed] font-['Inter',sans-serif]`).
- The export templates are written once in TSX. JavaScript output strips the types with Sucrase and
  re-formats with Prettier.

### Adding a new appearance option

1. Add the field to `TableAppearance` and `defaultAppearance` (`appearance.ts`).
2. Expose it as a CSS var in `getAppearanceVars()` or a class in `getTableClasses()`.
3. Add a control in `sidebar/style-panel.tsx` or `footer-panel.tsx` — usually one line, e.g.
   `<AppearanceColorField field="headerBackground" label="Header background" />`.
4. If the option changes generated code (not just a class or variable), add a preset to
   `scripts/check-export.mts`, then run `pnpm check:export`.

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

// Client-side: the table pages through `data` itself.
<DataTable data={users} columns={columns} isLoading={isLoading} />;

// Pinned columns: sticky on the left ("start") or right ("end") with a fixed width.
col.accessor("id", { header: "ID", meta: { pin: "start", width: 140 } });

// Server-side: `data` is the current page; the table renders the footer from `total`.
<DataTable
  data={response.items}
  columns={columns}
  isLoading={isLoading}
  pagination={{ page, pageSize: 10, total: response.total, onPageChange: setPage }}
/>;
```

Define `columns` at module scope (or memoize them). TanStack v9 recomputes row models when the reference changes.

> **API data in the builder** is fetched from the browser, so the API must allow cross-origin requests (CORS).

## Saved state

The three stores use Zustand's `persist` middleware (keys `react-table-pro:appearance`,
`react-table-pro:columns`, `react-table-pro:data`). Hydration is deferred to
`useRestoreSavedBuilder()` so server and first client render match. Saved state is merged
with current defaults, so adding a new option never breaks an older save — just give it a
default in `defaultAppearance` or `COLUMN_DEFAULTS`. Sample data is saved by id; API and
pasted rows are saved (up to 500).
