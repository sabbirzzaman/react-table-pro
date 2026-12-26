import { useState } from "react";

import {
  type DataTableServerPagination,
  DataTable,
  createDataTableColumnHelper,
} from "@/components/data-table";

type User = { id: number; name: string };

const col = createDataTableColumnHelper<User>();
const columns = col.columns([col.accessor("name", { header: "Name" })]);

export function ControlledPages({ users }: { users?: User[] }) {
  const [page, setPage] = useState(3);
  const control = { page, onPageChange: setPage };
  const server: DataTableServerPagination = { ...control, pageSize: 10, total: 90 };

  return (
    <>
      <DataTable data={users} columns={columns} />
      <DataTable data={users} columns={columns} pagination={control} />
      <DataTable data={users} columns={columns} pagination={server} />
      {/* @ts-expect-error -- server pages without a total */}
      <DataTable data={users} columns={columns} pagination={{ ...control, pageSize: 10 }} />
      {/* @ts-expect-error -- server pages without a page size */}
      <DataTable data={users} columns={columns} pagination={{ ...control, total: 90 }} />
    </>
  );
}
