"use client";

import { Price } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { useStore } from "@/lib/store";

export default function OrdersPage() {
  const { t, locale } = useT();
  const { orders } = useStore();
  const { bySlug: productBySlug } = useCatalog();

  return (
    <>
      <h1 className="text-2xl font-bold md:text-3xl">{t("myOrders")}</h1>
      {orders.length === 0 ? (
        <p className="text-muted">{t("noOrders")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id} className="rounded-card border border-line bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold">{o.id}</span>
                <span className="text-sm text-muted">{new Date(o.date).toLocaleDateString(locale)}</span>
              </div>
              <ul className="mt-2 text-sm text-muted">
                {o.items.map((i) => (
                  <li key={i.slug + (i.size ?? "")}>
                    {productBySlug[i.slug]?.name[locale] ?? i.name ?? i.slug}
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
