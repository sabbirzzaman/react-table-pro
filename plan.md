# UI redesign plan

We do one step at a time. Each step ends with a working app, a review by you, and its box ticked here.

## 1. What the product is

A visual builder for one React data table. You load data, choose columns, style the table, and copy the code into your project.

- **Who uses it:** React developers who want a good-looking TanStack table without styling it by hand.
- **Main path:** load data → set up columns → style → footer → export.
- **What must stay the hero:** the user's table. The app around it is the tool.

## 2. What is wrong today

Measured in the running app at 1920 × 902, and in a 390 × 700 phone-sized frame.

### Hierarchy and grouping

| Problem                                         | Evidence                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| The Style tab is too long                       | 1,622px of controls in an 846px panel, so almost two screens            |
| Everything looks equally important              | 7 color fields in a row, each with the same label, hex box and swatches |
| Controls are grouped by type, not by table part | Header settings are split across Colors, Layout and Sizing              |
| Tabs are out of order                           | Style comes first, but you need data and columns before styling         |
| An open column is very long                     | One open column makes the Columns tab about 1,900px tall                |

### Color and clarity

| Problem                            | Evidence                                                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| No identity                        | Default gray theme, blue button, rounded boxes. It could be any app                                             |
| The app takes on the table's color | Changing "Primary color" also recolors the builder's own buttons and switches, so tool and result blur together |
| Selected options are hard to see   | Selected segments are pale gray on white                                                                        |
| Swatches look the same             | Most of the 9 light surface swatches are nearly white                                                           |

### Ease of use

| Problem                | Evidence                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Small click targets    | 61 of the 70 buttons in the Style tab are 24px or smaller                                                          |
| No undo                | Loading data, Regenerate, Reset, deleting a column and Start over all lose work at once                            |
| Unclear labels         | "Data" is both a sidebar tab and a preview state. Device buttons are icons only                                    |
| Phones don't work well | The preview starts 1,736px down, about 2.5 screens. The header text wraps and is cut off, and the logo is squashed |

### What already works, and stays

Live preview, auto-save, automatic text color, keyboard-friendly Radix controls, light and dark themes, and the export itself.

## 3. Design direction

**Idea:** a print shop for tables. The builder is the press and the user's table is the proof lying on it.

**Material:** green-bar computer paper, the striped, hole-punched stock that tables were printed on for decades. It gives us a grainy paper look that belongs to this product.

**Character:** tactile, blunt, orderly.

### Rules

1. **Flat.** No gradients, blur or soft shadows. Depth comes from ink outlines and solid offset blocks.
2. **Sharp.** Every corner in the app is square. The user's table keeps whatever radius they choose.
3. **One ink per step.** Each step has its own color, and only the open step shows it in full. Color tells you where you are.
4. **Grain on paper only.** Never behind table rows, inputs or code.
5. **One showpiece.** The preview sheet with its punched-hole edges is the memorable part. Everything else stays quiet.

### Colors

| Name     | Light     | Dark      | Used for                             |
| -------- | --------- | --------- | ------------------------------------ |
| Paper    | `#DDE6DA` | `#121A2E` | App background, with grain           |
| Sheet    | `#F3F7F0` | `#1B2540` | Panels, inputs, menus                |
| Ink      | `#14213D` | `#EDF3EA` | Text, outlines, Export button        |
| Soft ink | `#46506A` | `#A7B1C6` | Help text                            |
| Green    | `#0B6B48` | `#3FC48D` | Step 1, Data                         |
| Blue     | `#1D4ED0` | `#86A8FF` | Step 2, Columns. Also the focus ring |
| Yellow   | `#FFC62B` | `#FFC62B` | Step 3, Style                        |
| Pink     | `#F58AB3` | `#F58AB3` | Step 4, Footer                       |
| Red      | `#BF2A17` | `#FF8472` | Errors and delete only               |

Contrast, already calculated:

- Ink on Paper is 12.5:1 and Soft ink on Paper is 6.3:1. Both pass the 4.5:1 minimum for text.
- White text works on light-theme Green, Blue and Red (5.9:1 or better).
- Yellow and Pink always carry dark ink text (7:1 or better). They are too light to stand alone on paper, so they always get an ink outline and are never used as text.
- In the dark theme, all five colors carry dark ink text (6.7:1 or better).

### Type

- **Archivo** for the whole interface. Its wide, heavy cut looks like wood type, so we use that for the product name and panel titles, and the normal cut for everything else.
- **Geist Mono** only for real code: hex values, data keys and exported files.
- Sentence case everywhere, replacing today's small all-caps section labels.
- Sizes: 12, 14, 16, 20 and 28px.

### Layout

```text
┌──────────────────────────────────────────────────────────────────┐
│ REACT TABLE PRO                    Docs  Theme  More  [ Export ] │
├────────┬────────────────────┬────────────────────────────────────┤
│ 1 Data │ Style       Reset  │ Width: Desktop Tablet Mobile       │
│ 2 Cols │                    │ Show:  Rows    Loading  Empty      │
│ 3 STYLE│ ▾ Theme            │                                    │
│ 4 Foot │ ▸ Whole table      │   ○ ┌────────────────────────┐ ○   │
│        │ ▸ Header           │   ○ │                        │ ○   │
│        │ ▸ Rows             │   ○ │    the user's table    │ ○   │
│        │                    │   ○ │                        │ ○   │
│        │                    │   ○ └────────────────────────┘ ○   │
└────────┴────────────────────┴────────────────────────────────────┘
```

On a phone, the preview sits on top, the steps become a bar along the bottom, and controls open over the lower half.

## 4. What must not change

- **The exported code.** This redesign restyles the builder only.
- **Default table styling.** A new user's table looks the same as today.
- **Saved work.** Existing browser saves still load.

One trap to handle first: the preview borrows the app's corner radius and font. If we make the app sharp without isolating the preview, "Rounded" page buttons would look square in the preview but still export as rounded. Step 1 fixes this before anything else is restyled.

## 5. Steps

### [x] Step 1. Foundation

- Isolate the preview so app corners, fonts and colors can't change the user's table.
- Stop the table's primary color from recoloring the builder.
- Add the new colors for light and dark, square corners, and Archivo.
- Add the paper grain as one small, static, repeating image.

**Done when:** the preview table looks the same before and after, compared by screenshot in both themes.

Files: `globals.css`, `fonts.ts`, `playground.tsx`, `preview-panel.tsx`

### [x] Step 2. Basic controls

- Restyle buttons, inputs, selects, switches, sliders, segmented controls, menus, tooltips and dialogs: square, 2px ink outline, flat fill.
- Selected means solid color, never pale gray.
- Buttons press down into their offset block when clicked.
- Click targets are at least 32px, or 44px on phones, with a clear focus ring.

**Done when:** every control shows distinct normal, hover, focus, selected and disabled states in both themes.

Files: `components/ui/*`

### [x] Step 3. App frame and navigation

- New header with the product name in wide type and one strong Export button.
- Turn the tabs into a numbered step rail: Data, Columns, Style, Footer. All steps stay clickable at any time.
- Each step's color marks its rail button and panel title.
- New phone layout with the preview first.

**Done when:** at 390px wide the preview is on the first screen, and nothing wraps or gets cut off.

Files: `playground.tsx`, `sidebar.tsx`, `project-menu.tsx`, `theme-toggle.tsx`

### [x] Step 4. Preview sheet

- Build the showpiece: the table on a paper sheet with punched-hole edges, over the grainy background.
- Label the toolbar groups "Width" and "Show", and rename the "Data" state to "Rows".
- Add text labels to the device buttons.

**Done when:** the table is the first thing you notice, and the holes never overlap or crowd it at any width.

Files: `preview-panel.tsx`

### [x] Step 5. Style panel

The biggest usability gain.

- Regroup by table part: **Theme**, **Whole table**, **Header**, **Rows**. Groups open and close, and Theme starts open.
- Shrink each color field to one row (swatch, name, hex). Clicking it opens the swatches and picker.
- Replace the near-identical swatches with ones you can tell apart.
- Add a few ready-made table themes next to Light and Dark.

| Group       | Contains                                                           |
| ----------- | ------------------------------------------------------------------ |
| Theme       | Ready-made themes, primary color                                   |
| Whole table | Table type, background, border color, text color, corner radius    |
| Header      | Background, text, bottom border, height, sticky header, max height |
| Rows        | Row height, stripe colors, hover style and colors                  |

**Done when:** all four groups are visible without scrolling at 1440 × 900 when only Theme is open, and every current setting is still there.

Files: `style-panel.tsx`, `color-control.tsx`, `control-section.tsx`, `config.ts`

### [x] Step 6. Columns panel

- Compact column rows with drag to reorder. The up and down buttons stay for keyboard users.
- Split an open column into Content, Text and Pinning, with Content open first.
- Move the shared pinned-column look into its own closed group.

**Done when:** opening a column and changing its title, data key and alignment needs no scrolling at 1440 × 900.

Files: `columns-panel.tsx`, `column-editor.tsx`, `use-drag-reorder.ts`

### [x] Step 7. Data and Footer panels

- Data: clearer source choice, a summary of what is loaded, and errors that say how to fix the problem.
- Say that loading data replaces the columns before the click, not after it.
- Footer: same grouping as Style, with settings hidden while their switch is off.

**Done when:** all four panels share one layout pattern.

Files: `data-panel.tsx`, `footer-panel.tsx`

### [x] Step 8. Undo

- After loading data, Regenerate, Reset, deleting a column or Start over, show a short message with an **Undo** button.

**Done when:** each of those five actions can be fully undone, checked one by one.

Files: `store/undo.ts`, the three stores, `undo-message.tsx`

### [x] Step 9. Export dialog

- Show it as clear steps: install, copy the table file, copy the example.
- Make Copy the main action, with a clear "Copied" state.
- Show an error message if generating the code fails. Today the dialog would stay on "Generating...".

**Done when:** a first-time user can tell what to copy, and where to put it, without opening the docs.

Files: `export-dialog.tsx`, `copy-button.tsx`, `code-block.tsx`, `code-export/`

### [x] Step 10. Docs page

- Apply the same look, and keep the reading area plain and calm.
- Update the text for the renamed and regrouped controls. Update the README too.

**Done when:** every control named in the docs matches the app.

Files: `docs/layout.tsx`, `docs-nav.tsx`, `nav.ts`, `page.mdx`, `mdx-components.tsx`, `callout.tsx`, `README.md`

### [x] Step 11. Final check

- Walk the main path on desktop and phone, in light and dark, using only a keyboard once.
- Check text contrast, reduced motion and long column names.
- Run `pnpm check`, `pnpm check:export` and `pnpm build`.
- Compare exported files with the ones from before Step 1. They should be identical.

## 6. Ideas for later

Not part of this redesign:

- Full undo and redo history.
- Save several table designs.
- Search and filter in the exported table.

## 7. Decisions for you

I'll use the suggested answer unless you say otherwise.

| #   | Question                                          | Suggested                                                                   |
| --- | ------------------------------------------------- | --------------------------------------------------------------------------- |
| 1   | Pale green paper, or a neutral gray-white?        | Pale green. It comes from real table paper and avoids the common cream look |
| 2   | One color per step, or a single accent color?     | One per step. It's bolder and helps people find their place                 |
| 3   | Reorder the tabs to Data, Columns, Style, Footer? | Yes. It matches the order people work in                                    |
| 4   | Keep the dark theme?                              | Yes, as dark blue paper                                                     |

## 8. Click to edit

**Goal:** click a part of the table in the preview, and its settings open. New users no longer have to guess which step holds a setting.

### What a click opens

| Click on                     | Opens                                    |
| ---------------------------- | ---------------------------------------- |
| A column title or a cell     | Step 2, with that column's settings open |
| The empty part of the footer | Step 4, Whole footer                     |
| The page buttons             | Step 4, Pagination                       |
| The row count text           | Step 4, Row count                        |
| The paper around the table   | Nothing                                  |

Header, Rows and Whole table settings (step 3) style every column at once, so no single click clearly means them. The open column gets two links for that: **Style all headers** and **Style all rows**.

### Edit or Try

A click on a column title already sorts, and page buttons already change the page. One click can't do both, so the preview toolbar gets a small switch:

- **Edit** (the default): clicks open settings. The part under the pointer gets an ink outline and a small label, such as "Total column".
- **Try**: the table behaves as it will in the user's project, with sorting and pages.

The choice isn't saved. The line under the table says what a click does in the current mode.

### Rules

- The table's own files and the exported code don't change. The preview works out what was clicked from outside the table.
- Nothing is lost for keyboard users: every setting stays reachable through the steps. In Edit, Enter on a column title or page button opens its settings.
- On phones the controls open over the lower half, as they do now, and the clicked part scrolls into view above them.

### Steps

#### [x] Step A. Open any setting from anywhere

- Move the open step and the open column into one small store, next to the open sections.
- Add one function that opens a step, a section and, if needed, a column, then scrolls to it.

**Done when:** the steps work exactly as before, and each place in the table above can be opened with that function.

Files: `store/use-panel-store.ts` (new), `sidebar.tsx`, `control-section.tsx`, `columns-panel.tsx`

#### [x] Step B. Clicks in the preview

- Add the Edit and Try switch, and open the right settings on a click.
- Pinned columns are drawn in a different order than the list, so match them by their drawn order.

**Done when:** every row of the table above works, also with pinned columns, and Try sorts and changes pages as today.

Files: `preview-panel.tsx`, `lib/preview-target.ts` (new)

#### [x] Step C. Show what is clickable

- Outline and label the part under the pointer, drawn over the table instead of inside it.
- Add the two links to the open column, and update the line under the table and the docs.

**Done when:** the outline stays in place while scrolling sideways, it works in both themes and at 390px, and all exported files are identical to before.

Files: `preview-highlight.tsx` (new), `column-editor.tsx`, `docs/page.mdx`
