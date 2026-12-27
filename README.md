# React Table Pro

Design a [TanStack Table](https://tanstack.com/table) data table visually, then export the
component as `data-table.tsx` or `data-table.jsx`.

The builder has four steps, and a live preview next to them:

1. **Data**: built-in samples, rows from an API, or pasted JSON
2. **Columns**: add, reorder (drag or arrow buttons) and delete; title, data key (nested keys like `address.city` too), alignment, sorting, a filter (dropdown, number range or date range), how values are shown (number, currency, date, badge, link, or yes or no), font, size, weight, color, and pinning left or right with an optional divider and shadow. Also an optional search box
3. **Style**: six table themes and a primary color, then settings for the whole table, the header and the rows
4. **Footer**: pagination (rows per page, button style and shape), row count (wording and style), background

Clicking a part of the table in the preview opens its settings. Switch **Click to** to **Try** to sort, search, filter and change pages instead.

Also:

- **Export**: TypeScript or JavaScript, in three steps: install command, `data-table`, and an `example-table` wired to your data. Optionally also a hook that keeps the page, sort, search and filters in the link, and a `columns` file that more than one table can use
- **Undo**: after loading data, Regenerate, Reset, deleting a column or Start over
- **Auto-save**: everything is saved in the browser (localStorage) and restored on reload; ⋯ → Start over resets it
- **Light, dark or system** look for the builder. The table follows it until you pick a table theme or change a color

## Documentation

Full user docs live in the app at **`/docs`** (source: `src/app/docs/page.mdx`): prerequisites,
a guide to every builder control, the `<DataTable />` API, columns, cell formats, sorting, pagination, search, filters, the view in the link, pinning,
a migration guide from the old copy-paste DataTable, theming, and troubleshooting. This README
covers working on the project itself.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Radix)
- **TanStack Table v9**
- **Zustand** for builder state
- **Phosphor Icons**
- **next-themes** for the builder's light/dark mode
- **Shiki** (highlighting), **Sucrase** + **Prettier** (TSX → JSX in the browser)
- **Vercel Web Analytics** (page views only, off in `pnpm dev`; must be enabled in the Vercel project)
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
├── hooks/                            # Shared hooks: drag to reorder, media query, mounted
├── components/
│   ├── docs/                         # Callout used in the docs page
│   ├── data-table/                   # ⭐ The DataTable used by the live preview
│   │   ├── data-table.tsx            #    Markup + TanStack wiring
│   │   ├── data-table-states.tsx     #    Loading / empty / no matches states
│   │   ├── data-table-search.tsx     #    Search box + what it looks at
│   │   ├── data-table-filters.tsx    #    Column filters: controls + what they match
│   │   ├── data-table-footer.tsx     #    Total text + pagination
│   │   ├── pagination.ts             #    Total formats, page-number helper
│   │   ├── pinning.ts                #    Sticky offsets + ordering for pinned columns
│   │   ├── appearance.ts             #    Appearance type, CSS vars, class names per slot
│   │   ├── table-features.ts         #    TanStack v9 features, column meta, typed column helper
│   │   └── index.ts
│   └── ui/                           # shadcn/ui primitives, restyled for the print look
├── features/
│   ├── playground/                   # The builder
│   │   ├── components/
│   │   │   ├── controls/             #    Reusable inputs, sections + appearance-fields (inputs bound to the store)
│   │   │   ├── sidebar/              #    Steps: data, columns (+ column-editor), style, footer
│   │   │   ├── export/               #    Export dialog, copy button + highlighted code block
│   │   │   ├── preview-panel.tsx     #    Toolbar + live <DataTable />
│   │   │   ├── preview-highlight.tsx #    Outline + name of the part under the pointer
│   │   │   ├── preview-sheet.tsx     #    Punched-hole paper behind the table
│   │   │   ├── undo-message.tsx      #    "Deleted Email · Undo" message
│   │   │   └── playground.tsx        #    Page layout
│   │   ├── data/samples/             #    Built-in datasets
│   │   ├── lib/                      #    Helpers: loading rows, object paths, value formatting, column building,
│   │   │                             #    cell-formats (how cells look, copied into the export), format-fit and
│   │   │                             #    column-filters (what fits the data), preview-target (which part
│   │   │                             #    of the table was clicked)
│   │   ├── store/                    #    Zustand: appearance, data, columns, open panel, export choices (+ persist.ts, undo.ts)
│   │   ├── config.ts                 #    Table themes, swatches, ranges, fonts, filter kinds, cell formats, API examples
│   │   └── types.ts                  #    ColumnConfig, DataSource, Row, LoadError
│   └── code-export/                  # Code generation (no React)
│       ├── templates/                #    data-table, example-table, columns, cell-formats + url-state templates (written once, in TSX)
│       ├── infer-row-type.ts         #    Builds the `Row` type from all the rows
│       ├── paged-example.ts          #    Whether the example asks the API page by page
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
                                    ─► use-table-url-state.ts / .js   (optional)
                                    ─► columns.tsx / .jsx             (optional)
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
3. Add a control to the matching section in `sidebar/style-panel.tsx` or `footer-panel.tsx`,
   usually one line, e.g. `<AppearanceColorField field="headerBackground" label="Background" />`.
   If it's a color that themes should set, add it to `TABLE_COLOR_KEYS` and every theme in `config.ts`.
4. If the option changes generated code (not just a class or variable), add a preset to
   `scripts/check-export.mts`, then run `pnpm check:export`.

### Adding a column option

1. Add the field to `ColumnConfig` (`types.ts`) and its default in `createColumn()` (`lib/columns.ts`).
2. Apply it in `toPreviewColumns()` (preview) and `renderColumn()` / `getCellClassName()` (export template).
3. Add the input to one of the tabs in `sidebar/column-editor.tsx`.

### Adding a cell format

1. Add it to `CellFormat` (`types.ts`) and to `FORMAT_OPTIONS` (`config.ts`).
2. Write it in `lib/cell-formats.tsx` and copy it to `cell-formats-template.ts`. `pnpm check:export` fails when the two differ.
3. Say which data it fits in `lib/format-fit.ts`, and add its settings to `sidebar/format-fields.tsx`.
4. Add it to `writeFormats()` in `scripts/check-export.mts`.

### Making an action undoable

Wrap it in `withUndo("Deleted Email", () => …)` from `store/undo.ts`. It compares the three stores
before and after, and shows the message with the **Undo** button if anything changed.

### Look of the builder

Colors, paper grain, offset blocks and the focus ring are defined in `src/app/globals.css`. The
preview sits in `.table-scope`, which puts back stock shadcn colors, so the builder's look never
leaks into the user's table.

When you rename a control, update `src/app/docs/page.mdx` too.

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

// Filters above the header: "choice" (a dropdown), "number" or "date" (from and to).
col.accessor("role", { header: "Role", meta: { filter: "choice" } });

// Server-side: `data` is the current page, already sorted by your API. The footer uses `total`.
<DataTable
  data={response.items}
  columns={columns}
  isLoading={isLoading}
  sorting={sorting}
  onSortingChange={(updater) => {
    setSorting(updater);
    setPage(1);
  }}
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

## License

[MIT](LICENSE) © Sabbir Zzaman
