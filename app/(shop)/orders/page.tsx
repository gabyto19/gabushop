"use client";

import { useEffect, useState } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { Price } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { useT, type TKey } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { Order, OrderStatus } from "@/lib/types";

const statusKeys: Record<OrderStatus, TKey> = {
  new: "statusNew",
  processing: "statusProcessing",
  shipped: "statusShipped",
  delivered: "statusDelivered",
  cancelled: "statusCancelled",
};
const statusDot: Record<OrderStatus, string> = {
  new: "bg-outline",
  processing: "bg-outline",
  shipped: "bg-primary",
  delivered: "bg-primary",
  cancelled: "bg-error",
};

export default function OrdersPage() {
  const { t, locale } = useT();
  const { orders: localOrders } = useStore();
  const { bySlug } = useCatalog();
  const { ready, user } = useAccount();
  const [accountOrders, setAccountOrders] = useState<Order[] | null>(null);

  // Signed-in shoppers see their account's orders with the live status;
  // guests see the copies kept in this browser.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/account/orders", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list: Order[]) => !cancelled && setAccountOrders(list))
      .catch(() => !cancelled && setAccountOrders([]));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const loading = !ready || (user !== null && accountOrders === null);
  const orders = user ? (accountOrders ?? []) : localOrders;

  return (
    <>
      <h1 className="page-title">{t("myOrders")}</h1>
      {loading ? null : orders.length === 0 ? (
        <p className="text-muted">{t("noOrders")}</p>
      ) : (
        <ul className="flex max-w-3xl flex-col divide-y divide-line border-y border-line">
          {orders.map((o) => (
            <li key={o.id} className="py-6">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-mono text-sm font-semibold">{o.id}</span>
                {user && o.status && (
                  <span className="inline-flex items-center gap-2 text-sm">
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDot[o.status]}`} aria-hidden="true" />
                    {t(statusKeys[o.status])}
                  </span>
                )}
                <span className="ml-auto text-sm text-muted">{new Date(o.date).toLocaleDateString(locale)}</span>
              </div>
              <ul className="mt-2 text-sm text-muted">
                {o.items.map((i) => (
                  <li key={i.slug + (i.size ?? "")}>
                    {bySlug[i.slug]?.name[locale] ?? i.name ?? i.slug}
                    {i.size && ` (${i.size})`} × {i.qty}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between">
                <span className="text-sm text-muted">{t("total")}</span>
                <Price gel={o.total} className="font-semibold" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
