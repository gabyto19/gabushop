"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ProductGrid } from "@/components/ProductCard";
import { FitBadge, Price, ProductImage, StockBadge } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { categoryById } from "@/lib/categories";
import { preferredSize, productImages } from "@/lib/products";
import { addToCart, useStore } from "@/lib/store";

export function ProductView({ slug }: { slug: string }) {
  const { products, bySlug } = useCatalog();
  const p = bySlug[slug];
  const { t, locale } = useT();
  const { profile } = useStore();
  const [picked, setPicked] = useState<string>();
  const [added, setAdded] = useState(false);
  const [shown, setShown] = useState<string>();
  if (!p) return null; // removed from the catalog since this page was rendered

  // Default to the profile's size until the shopper picks another one.
  const size = picked ?? preferredSize(p, profile);
  const photos = productImages(p);
  // The picked thumbnail, unless that photo has since been removed from the product.
  const photo = shown && photos.includes(shown) ? shown : photos[0];
  const needsSize = Boolean(p.sizes) && !size;
  const category = categoryById[p.category];
  const similar = products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);

  return (
    <>
      <div className="grid gap-8 md:grid-cols-[1.45fr_1fr] md:gap-16">
        <div className="flex flex-col gap-3 md:gap-4">
          {photos.length ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={p.name[locale]} className="aspect-square w-full rounded-card bg-surface-low object-cover" />
          ) : (
            <ProductImage product={p} className="w-full rounded-card text-3xl md:text-5xl" />
          )}
          {photos.length > 1 && (
            <ul className="grid grid-cols-5 gap-2 md:grid-cols-6 md:gap-3">
              {photos.map((src, index) => (
                <li key={src}>
                  <button
                    type="button"
                    aria-label={`${index + 1} / ${photos.length}`}
                    aria-pressed={src === photo}
                    onClick={() => setShown(src)}
                    className={`block w-full overflow-hidden rounded-xl border-2 transition-opacity duration-150 ${
                      src === photo ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" className="aspect-square w-full bg-surface-low object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col md:pt-6">
          <p className="text-sm text-muted">
            <Link href={`/catalog?category=${category.id}`} className="hover:text-ink">{category.name[locale]}</Link>
            {" · "}
            {p.brand}
          </p>
          <h1 className="mt-3 text-[28px] font-bold tracking-tight md:text-[40px]">{p.name[locale]}</h1>
          <Price gel={p.price} className="mt-3 self-start text-2xl font-semibold md:text-[28px]" />

          {p.sizes && (
            <fieldset className="mt-8">
              <legend className="mb-3 text-[13px] text-muted">{t("size")}</legend>
              <div className="flex flex-wrap gap-2">
                {p.sizes.options.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => setPicked(s)}
                    className="chip min-w-12 justify-center px-4 py-3 font-medium aria-[pressed=false]:text-ink"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <button
            type="button"
            className="btn mt-8 w-full py-4 text-[15px]"
            disabled={p.stock === 0 || needsSize}
            onClick={() => {
              addToCart(p.slug, size);
              setAdded(true);
              setTimeout(() => setAdded(false), 2000);
            }}
          >
            {p.stock === 0 ? t("outOfStock") : needsSize ? t("chooseSize") : t("addToCart")}
          </button>

          <div className="mt-5 flex min-h-5 flex-col gap-2">
            {added ? (
              <p role="status" className="text-sm text-primary">
                {t("added")} —{" "}
                <Link href="/cart" className="underline">{t("cart")}</Link>
              </p>
            ) : (
              <FitBadge product={p} full />
            )}
          </div>

          <div className="mt-10 border-t border-line">
            {(p.fitment || p.universal) && (
              <details open className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-medium [&::-webkit-details-marker]:hidden">
                  {t("compat")}
                  <ChevronDown size={18} strokeWidth={1.5} className="transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pb-5 text-sm text-muted">
                  {p.universal ? (
                    <p>{t("universal")}</p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {p.fitment!.map((f) => (
                        <li key={f.make + f.model}>
                          {f.make} {f.model} {f.from}–{f.to}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            )}
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-b border-line py-5 text-sm">
              <dt className="text-muted">{t("inStock")}</dt>
              <dd>{p.stock > 0 ? `${p.stock} ${t("pcs")}` : <StockBadge product={p} />}</dd>
              <dt className="text-muted">{t("reviews")}</dt>
              <dd>
                {p.rating} · {p.reviews}
              </dd>
              <dt className="text-muted">SKU</dt>
              <dd className="font-mono">{String(p.id).padStart(5, "0")}</dd>
            </dl>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold md:text-[28px]">{category.name[locale]}</h2>
          <ProductGrid items={similar} />
        </section>
      )}
    </>
  );
}
