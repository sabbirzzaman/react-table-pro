// Two tables with the same columns. Checked against a generated `columns.tsx`
// by scripts/check-export.mts.
import { type Row, YesNo, columns, formatDate, DATE_FORMAT } from "@/components/columns";
import { DataTable, createDataTableColumnHelper } from "@/components/data-table";

const col = createDataTableColumnHelper<Row>();

// The same columns, and one more.
const adminColumns = [
  ...columns,
  col.display({
    id: "actions",
    header: "",
    cell: ({ row }) => <button type="button">Edit {row.original.name}</button>,
  }),
];

// Other columns, with the same formats.
const shortColumns = col.columns([
  col.accessor("name", { header: "Name" }),
  col.accessor("active", { header: "On", cell: (info) => <YesNo value={info.getValue()} /> }),
  col.accessor("joinedAt", {
    header: "Since",
    cell: (info) => formatDate(info.getValue(), DATE_FORMAT),
  }),
  // @ts-expect-error -- not a key of the shared row type
  col.accessor("nmae", { header: "Name" }),
]);

export function TwoTables({ members, admins }: { members: Row[]; admins: Row[] }) {
  return (
    <>
      <DataTable data={members} columns={columns} />
      <DataTable data={admins} columns={adminColumns} />
      <DataTable data={admins} columns={shortColumns} />
      {/* @ts-expect-error -- rows of another kind */}
      <DataTable data={[{ sku: "KB-201" }]} columns={columns} />
    </>
  );
}
