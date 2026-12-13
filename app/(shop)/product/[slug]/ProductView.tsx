"use client";

import Link from "next/link";
import { useState } from "react";
import { Star } from "lucide-react";
import { ProductGrid } from "@/components/ProductCard";
import { FitBadge, Price, ProductImage, StockBadge } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { categoryById } from "@/lib/categories";
import { preferredSize } from "@/lib/products";
import { addToCart, useStore } from "@/lib/store";

export function ProductView({ slug }: { slug: string }) {
  const { products, bySlug } = useCatalog();
  const p = bySlug[slug];
  const { t, locale } = useT();
  const { profile } = useStore();
  const [picked, setPicked] = useState<string>();
  const [added, setAdded] = useState(false);
  if (!p) return null; // removed from the catalog since this page was rendered

  // Default to the profile's size until the shopper picks another one.
  const size = picked ?? preferredSize(p, profile);
  const needsSize = Boolean(p.sizes) && !size;
  const category = categoryById[p.category];
  const similar = products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);

  return (
    <>
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:underline">{t("home")}</Link> /{" "}
        <Link href={`/catalog?category=${category.id}`} className="hover:underline">{category.name[locale]}</Link> /{" "}
        <span>{p.name[locale]}</span>
      </nav>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <ProductImage product={p} className="rounded-card text-2xl" />

        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            <span className="font-semibold">{p.brand}</span> ·{" "}
            <span className="font-mono">SKU {String(p.id).padStart(5, "0")}</span>
          </p>
          <h1 className="text-2xl font-bold md:text-3xl">{p.name[locale]}</h1>
          <p className="flex items-center gap-1 text-sm text-muted">
            <Star size={16} className="fill-current text-primary" aria-hidden="true" />
            {p.rating} · {p.reviews} {t("reviews")}
          </p>
          <Price gel={p.price} className="self-start text-3xl" />
          <div className="flex flex-wrap items-center gap-2">
            <StockBadge product={p} />
            {p.stock > 0 && (
              <span className="text-sm text-muted">
                {p.stock} {t("pcs")}
              </span>
            )}
            <FitBadge product={p} />
          </div>

          {p.sizes && (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">{t("size")}</legend>
              <div className="flex flex-wrap gap-2">
                {p.sizes.options.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => setPicked(s)}
                    className={`min-w-12 rounded-lg border px-3 py-2 text-sm font-semibold ${
                      size === s ? "border-primary bg-primary text-on-primary" : "border-line bg-card hover:border-primary"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {(p.fitment || p.universal) && (
            <div className="rounded-card bg-primary-soft p-4 text-sm text-on-primary-soft">
              <p className="font-semibold">{t("compat")}</p>
              {p.universal ? (
                <p className="mt-1">{t("universal")}</p>
              ) : (
                <ul className="mt-1 list-disc pl-5">
                  {p.fitment!.map((f) => (
                    <li key={f.make + f.model}>
                      {f.make} {f.model} {f.from}–{f.to}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <button
            type="button"
            className="btn py-3 text-base"
            disabled={p.stock === 0 || needsSize}
            onClick={() => {
              addToCart(p.slug, size);
              setAdded(true);
              setTimeout(() => setAdded(false), 2000);
            }}
          >
            {needsSize ? t("chooseSize") : t("addToCart")}
          </button>
          <p role="status" className="min-h-5 text-sm font-medium text-success">
            {added && (
              <>
                {t("added")} —{" "}
                <Link href="/cart" className="underline">{t("cart")}</Link>
              </>
            )}
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">{category.name[locale]}</h2>
          <ProductGrid items={similar} />
        </section>
      )}
    </>
  );
}
