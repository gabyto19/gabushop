"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Price, ProductImage } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { setQty, useStore } from "@/lib/store";

export default function CartPage() {
  const { t, locale } = useT();
  const { cart } = useStore();
  const { bySlug: productBySlug } = useCatalog();
  const lines = cart.filter((i) => productBySlug[i.slug]);
  const total = lines.reduce((sum, i) => sum + productBySlug[i.slug].price * i.qty, 0);

  return (
    <>
      <h1 className="page-title">{t("cart")}</h1>
      {lines.length === 0 ? (
        <div>
          <p className="text-muted">{t("cartEmpty")}</p>
          <Link href="/catalog" className="btn mt-4">{t("continueShopping")}</Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
          <ul className="flex h-fit flex-col divide-y divide-line border-b border-line">
            {lines.map((i) => {
              const p = productBySlug[i.slug];
              return (
                <li key={i.slug + (i.size ?? "")} className="flex gap-4 py-6 first:pt-0 md:gap-5">
                  <ProductImage product={p} className="h-20 w-20 shrink-0 rounded-card !p-1 text-xs md:h-24 md:w-24" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link href={`/product/${p.slug}`} className="font-medium hover:text-primary">
                      {p.name[locale]}
                    </Link>
                    <p className="text-sm text-muted">
                      {p.brand}
                      {i.size && ` · ${t("size")}: ${i.size}`}
                    </p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button type="button" className="btn btn-ghost h-8 w-8 p-0" aria-label="−" onClick={() => setQty(i.slug, i.size, i.qty - 1)}>
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center tabular-nums">{i.qty}</span>
                        <button type="button" className="btn btn-ghost h-8 w-8 p-0" aria-label="+" disabled={i.qty >= p.stock} onClick={() => setQty(i.slug, i.size, i.qty + 1)}>
                          <Plus size={14} />
                        </button>
                        <button type="button" className="ml-2 flex h-8 w-8 items-center justify-center rounded-full text-muted hover:text-error" aria-label={t("remove")} onClick={() => setQty(i.slug, i.size, 0)}>
                          <Trash2 size={16} strokeWidth={1.5} />
                        </button>
                      </div>
                      <Price gel={p.price * i.qty} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="flex h-fit flex-col gap-4 rounded-3xl bg-surface-low p-6 md:p-10">
            <div className="flex justify-between text-sm">
              <span className="text-muted">{t("subtotal")}</span>
              <Price gel={total} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">{t("delivery")}</span>
              <span>{t("free")}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-6">
              <span className="text-lg font-semibold">{t("total")}</span>
              <Price gel={total} className="text-[28px] font-bold" />
            </div>
            <Link href="/checkout" className="btn mt-2 py-4">{t("checkout")}</Link>
            <Link href="/catalog" className="text-center text-sm text-muted hover:text-ink">{t("continueShopping")}</Link>
          </aside>
        </div>
      )}
    </>
  );
}
