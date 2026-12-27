// Added to a generated example by scripts/check-export.mts. These lines stand in for its code.
import { createDataTableColumnHelper } from "@/components/data-table";
import { Badges, formatDate, formatNumber } from "@/features/playground/lib/cell-formats";

type Row = {
  id: number;
  amount: number | string;
  /** Always null in the data so far. Fill in the real type. */
  note: unknown;
  address: { city: string; zip: unknown } | null;
  tags: (string | number)[];
  prices: Record<string, number | null>;
  late?: boolean;
};
type ApiResponse = { result: { "data.items": Row[]; total: number } };
const col = createDataTableColumnHelper<Row>();
const USD_FORMAT = new Intl.NumberFormat();
const DATE_FORMAT = new Intl.DateTimeFormat();

/* Tests */

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

export const rowType: Equal<
  Row,
  {
    id: number;
    amount: number | string;
    note: unknown;
    address: { city: string; zip: unknown } | null;
    tags: (string | number)[];
    prices: Record<string, number | null>;
    late?: boolean;
  }
> = true;

export const responseType: Equal<ApiResponse, { result: { "data.items": Row[]; total: number } }> =
  true;

export const typedColumns = [
  col.accessor("id", { cell: (info) => info.getValue().toFixed(2) }),
  col.accessor("address.city", { cell: (info) => info.getValue()?.toUpperCase() }),
  // @ts-expect-error -- a misspelled key
  col.accessor("amuont", { header: "Amount" }),
  // @ts-expect-error -- a misspelled nested key
  col.accessor("address.ctiy", { header: "City" }),
  // @ts-expect-error -- one of the amounts is text
  col.accessor("amount", { cell: (info) => info.getValue().toFixed(2) }),
  // @ts-expect-error -- the address can be missing
  col.accessor("address.city", { cell: (info) => info.getValue().toUpperCase() }),
];

export const firstNote: Row["note"] = "The first real note fits";

// @ts-expect-error -- not a list
export const wrongResponse: ApiResponse = { result: { "data.items": {}, total: 1 } };

/* Format tests */

export const formattedColumns = [
  // A number, text and nothing at all.
  col.accessor("amount", { cell: (info) => formatNumber(info.getValue(), USD_FORMAT) }),
  col.accessor("tags", { cell: (info) => <Badges value={info.getValue()} otherColor="#64748b" /> }),
  col.accessor("id", { cell: (info) => formatDate(info.getValue(), DATE_FORMAT) }),
  // @ts-expect-error -- a date format for a number
  col.accessor("amount", { cell: (info) => formatNumber(info.getValue(), DATE_FORMAT) }),
  // @ts-expect-error -- no color for the other values
  col.accessor("tags", { cell: (info) => <Badges value={info.getValue()} /> }),
  // @ts-expect-error -- a misspelled key, also with a format
  col.accessor("amuont", { cell: (info) => formatNumber(info.getValue(), USD_FORMAT) }),
];
