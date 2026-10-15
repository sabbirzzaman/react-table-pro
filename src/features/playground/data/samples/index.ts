import type { Row, SampleDatasetId } from "../../types";
import { orders } from "./orders";
import { products } from "./products";
import { users } from "./users";

export const SAMPLE_DATASETS: Record<
  SampleDatasetId,
  { label: string; description: string; rows: Row[] }
> = {
  orders: { label: "Orders", description: "Flat rows, currency, statuses", rows: orders },
  users: { label: "Users", description: "Nested address, booleans", rows: users },
  products: { label: "Products", description: "Prices, stock, ratings", rows: products },
};

export const SAMPLE_DATASET_IDS = Object.keys(SAMPLE_DATASETS) as SampleDatasetId[];
