/**
 * Page navigation. `id`s are the heading slugs rehype-slug generates from page.mdx
 * (lowercase, spaces → dashes) — update both when renaming a heading.
 */
export const DOCS_NAV = [
  {
    title: "Get started",
    items: [
      { id: "overview", label: "Overview" },
      { id: "prerequisites", label: "Prerequisites" },
      { id: "quick-start", label: "Quick start" },
    ],
  },
  {
    title: "The builder",
    items: [
      { id: "using-the-builder", label: "Using the builder" },
      { id: "exporting-your-table", label: "Exporting your table" },
    ],
  },
  {
    title: "The component",
    items: [
      { id: "using-the-datatable-component", label: "Using <DataTable />" },
      { id: "defining-columns", label: "Defining columns" },
      { id: "cell-formats", label: "Cell formats" },
      { id: "sorting", label: "Sorting" },
      { id: "pagination", label: "Pagination" },
      { id: "search", label: "Search" },
      { id: "filters", label: "Filters" },
      { id: "keeping-the-view-in-the-link", label: "View in the link" },
      { id: "pinned-columns", label: "Pinned columns" },
    ],
  },
  {
    title: "More help",
    items: [
      { id: "migrating-from-your-old-datatable", label: "Migrating your old table" },
      { id: "customizing-after-export", label: "Customizing after export" },
      { id: "troubleshooting", label: "Troubleshooting" },
      { id: "working-on-react-table-pro", label: "Working on the project" },
    ],
  },
];
