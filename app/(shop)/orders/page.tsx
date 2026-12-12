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
const statusStyle: Record<OrderStatus, string> = {
  new: "bg-warning-soft text-on-warning-soft",
  processing: "bg-primary-soft text-on-primary-soft",
  shipped: "bg-primary-soft text-on-primary-soft",
  delivered: "bg-success-soft text-on-success-soft",
  cancelled: "bg-error-soft text-on-error-soft",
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
      <h1 className="text-2xl font-bold md:text-3xl">{t("myOrders")}</h1>
      {loading ? null : orders.length === 0 ? (
        <p className="text-muted">{t("noOrders")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id} className="rounded-card border border-line bg-card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold">{o.id}</span>
                {user && o.status && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyle[o.status]}`}>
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
              <div className="mt-2 flex justify-between border-t border-line pt-2">
                <span>{t("total")}</span>
                <Price gel={o.total} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
