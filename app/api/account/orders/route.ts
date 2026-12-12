import { getOrder } from "@/lib/server/data";
import { currentUser } from "@/lib/server/users";
import type { Order } from "@/lib/types";

/** The signed-in shopper's orders with their current status. */
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const orders = await Promise.all(user.orderIds.slice(0, 100).map((id) => getOrder(id)));
  // Only orders that really belong to this account.
  return Response.json(orders.filter((o): o is Order => o !== null && o.userId === user.id));
}
