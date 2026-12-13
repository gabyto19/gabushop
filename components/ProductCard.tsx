"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { useT } from "@/lib/i18n";
import { preferredSize } from "@/lib/products";
import { addToCart, useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { FitBadge, Price, ProductImage } from "./ui";

export function ProductCard({ product }: { product: Product }) {
  const { t, locale } = useT();
  const { profile } = useStore();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const href = `/product/${product.slug}`;

  function quickAdd() {
    // Sized products need a size: use the profile's size, otherwise open the page.
    const size = preferredSize(product, profile);
    if (product.sizes && !size) return router.push(href);
    addToCart(product.slug, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <Link href={href} className="block overflow-hidden rounded-card" tabIndex={-1} aria-hidden="true">
          <ProductImage product={product} className="w-full text-lg transition-opacity duration-150 group-hover:opacity-80 md:text-2xl" />
        </Link>
        {product.stock > 0 && (
          <button
            type="button"
            onClick={quickAdd}
            aria-label={`${t("addToCart")}: ${product.name[locale]}`}
            className={`absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 ${
              added ? "bg-primary text-on-primary" : "bg-surface text-ink hover:bg-primary hover:text-on-primary"
            }`}
          >
            {added ? <Check size={18} strokeWidth={1.75} aria-hidden="true" /> : <Plus size={18} strokeWidth={1.75} aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-1">
        <FitBadge product={product} />
        <Link href={href} className="font-medium leading-snug hover:text-primary [overflow-wrap:anywhere]">
          {product.name[locale]}
        </Link>
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
          <Price gel={product.price} />
          {product.stock === 0 && <span>{t("outOfStock")}</span>}
        </p>
      </div>
    </article>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
