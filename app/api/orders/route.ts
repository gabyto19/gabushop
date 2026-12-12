import { randomInt } from "crypto";
import { readProducts, saveOrder } from "@/lib/server/data";
import { currentUser, saveUser } from "@/lib/server/users";
import type { Order } from "@/lib/types";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Public endpoint: checkout posts the cart here. Prices and names always come
// from the server's catalog, never from the request.
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  const name = text(body.name, 120);
  const phone = text(body.phone, 40);
  const address = text(body.address, 300);
  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!name || !phone || !address || rawItems.length === 0) {
    return Response.json({ error: "missing fields" }, { status: 400 });
  }

  const bySlug = Object.fromEntries((await readProducts()).map((p) => [p.slug, p]));
  const items: Order["items"] = [];
  for (const raw of rawItems) {
    const product = bySlug[text(raw?.slug, 120)];
    const qty = Number(raw?.qty);
    const size = text(raw?.size, 20) || undefined;
    const sizeOk = product?.sizes ? Boolean(size && product.sizes.options.includes(size)) : !size;
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > product.stock || !sizeOk) {
      return Response.json({ error: "invalid item" }, { status: 400 });
    }
    items.push({ slug: product.slug, size, qty, price: product.price, name: product.name.ka });
  }

  const order: Order = {
    id: `GS-${Date.now().toString(36).toUpperCase()}${randomInt(36 ** 3).toString(36).toUpperCase().padStart(3, "0")}`,
    date: new Date().toISOString(),
    status: "new",
    items,
    total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    name,
    phone,
    address,
  };
  // Signed-in shoppers get the order linked to their account.
  const user = await currentUser();
  if (user) order.userId = user.id;
  await saveOrder(order);
  if (user) await saveUser({ ...user, orderIds: [order.id, ...user.orderIds].slice(0, 500) });
  return Response.json(order, { status: 201 });
}
