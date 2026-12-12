import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import seed from "@/data/products.json";
import type { Order, OrderStatus, Product } from "../types";
import { listKeys, readJson, writeJson } from "./storage";

const CATALOG_KEY = "catalog.json";
const ORDER_PREFIX = "orders/";

/** Current catalog straight from storage. Falls back to the bundled seed until the admin saves once. */
export async function readProducts(): Promise<Product[]> {
  return (await readJson<Product[]>(CATALOG_KEY)) ?? (seed as Product[]);
}

/** Catalog for storefront pages: cached, refreshed when the admin saves or after a few minutes. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  return readProducts();
}

export async function saveProducts(products: Product[]): Promise<void> {
  await writeJson(CATALOG_KEY, products);
  // Stale-while-revalidate: the first storefront visit after a save still gets the
  // old catalog and triggers the refresh; the next one sees the change.
  revalidateTag("catalog", "max");
}

// One file per order, so concurrent checkouts never overwrite each other.
export async function saveOrder(order: Order): Promise<void> {
  await writeJson(`${ORDER_PREFIX}${order.id}.json`, order);
}

export async function listOrders(): Promise<Order[]> {
  const keys = await listKeys(ORDER_PREFIX);
  const orders = await Promise.all(keys.map((k) => readJson<Order>(k)));
  return orders.filter((o): o is Order => o !== null).sort((a, b) => b.date.localeCompare(a.date));
}

export const getOrder = (id: string) =>
  /^GS-[A-Z0-9]+$/.test(id) ? readJson<Order>(`${ORDER_PREFIX}${id}.json`) : null;

export async function setOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
  const key = `${ORDER_PREFIX}${id}.json`;
  const order = await readJson<Order>(key);
  if (!order) return null;
  const next = { ...order, status };
  await writeJson(key, next);
  return next;
}
