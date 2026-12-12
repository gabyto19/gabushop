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
      <h1 className="text-2xl font-bold md:text-3xl">{t("cart")}</h1>
      {lines.length === 0 ? (
        <div>
          <p className="text-muted">{t("cartEmpty")}</p>
          <Link href="/catalog" className="btn mt-4">{t("continueShopping")}</Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <ul className="flex flex-col gap-3">
            {lines.map((i) => {
              const p = productBySlug[i.slug];
              return (
                <li key={i.slug + (i.size ?? "")} className="flex gap-3 rounded-card border border-line bg-card p-3">
                  <ProductImage product={p} className="h-20 w-20 shrink-0 rounded-lg !p-1 text-xs" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link href={`/product/${p.slug}`} className="font-semibold hover:text-primary">
                      {p.name[locale]}
                    </Link>
                    <p className="text-sm text-muted">
                      {p.brand}
                      {i.size && ` · ${t("size")}: ${i.size}`}
                    </p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button type="button" className="btn btn-ghost p-2" aria-label="−" onClick={() => setQty(i.slug, i.size, i.qty - 1)}>
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center font-semibold tabular-nums">{i.qty}</span>
                        <button type="button" className="btn btn-ghost p-2" aria-label="+" disabled={i.qty >= p.stock} onClick={() => setQty(i.slug, i.size, i.qty + 1)}>
                          <Plus size={14} />
                        </button>
                        <button type="button" className="btn btn-ghost ml-2 border-transparent p-2 text-error" aria-label={t("remove")} onClick={() => setQty(i.slug, i.size, 0)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <Price gel={p.price * i.qty} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="flex h-fit flex-col gap-4 rounded-card border border-line bg-card p-4">
            <div className="flex items-center justify-between text-lg">
              <span>{t("total")}</span>
              <Price gel={total} className="text-xl" />
            </div>
            <Link href="/checkout" className="btn py-3">{t("checkout")}</Link>
            <Link href="/catalog" className="text-center text-sm text-primary hover:underline">{t("continueShopping")}</Link>
          </aside>
        </div>
      )}
    </>
  );
}
