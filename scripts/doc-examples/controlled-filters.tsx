/** Every way to use column filters. `pnpm check:export` checks it against the exported table. */
import { useState } from "react";

import {
  type DataTableFilters,
  DataTable,
  createDataTableColumnHelper,
} from "@/components/data-table";

type Order = { id: number; status: string; amount: number };
const orders: Order[] = [];

const col = createDataTableColumnHelper<Order>();
const columns = col.columns([
  col.accessor("id", { header: "ID" }),
  col.accessor("status", {
    header: "Status",
    meta: { filter: "choice", filterOptions: ["open", { value: "paid", label: "Paid" }] },
  }),
  col.accessor("amount", { header: "Amount", meta: { filter: "number" } }),
  // @ts-expect-error -- there is no such filter
  col.accessor("amount", { id: "wrong", header: "Amount", meta: { filter: "slider" } }),
]);

export function ControlledFilters() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<DataTableFilters>({
    status: "paid",
    amount: { from: "100" },
  });

  return (
    <>
      <DataTable data={orders} columns={columns} />
      {/* The table's own rows. Only the filters are needed. */}
      <DataTable data={orders} columns={columns} filters={filters} onFiltersChange={setFilters} />
      {/* Server pages. */}
      <DataTable
        data={orders}
        columns={columns}
        filters={filters}
        onFiltersChange={(next, isTyping: boolean) => {
          setFilters(next);
          setPage(isTyping ? page : 1);
        }}
        pagination={{ page, pageSize: 10, total: 42, onPageChange: setPage }}
      />
      {/* @ts-expect-error -- the ends of a range are text, as the fields give them */}
      <DataTable data={orders} columns={columns} filters={{ amount: { from: 100 } }} />
    </>
  );
}
