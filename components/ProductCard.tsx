"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useT } from "@/lib/i18n";
import { preferredSize } from "@/lib/products";
import { addToCart, useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { FitBadge, Price, ProductImage, StockBadge } from "./ui";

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
    <article className="flex flex-col rounded-card border border-line bg-card p-3 transition-shadow hover:shadow-card md:p-4">
      <Link href={href} className="block overflow-hidden rounded-lg">
        <ProductImage product={product} />
      </Link>
      <p className="mt-3 text-xs font-semibold text-muted">{product.brand}</p>
      <Link href={href} className="mt-1 text-sm font-semibold leading-snug hover:text-primary md:text-base">
        {product.name[locale]}
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <StockBadge product={product} />
        <FitBadge product={product} />
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <Price gel={product.price} className="text-lg" />
        <button
          type="button"
          className="btn px-3 py-2"
          disabled={product.stock === 0}
          onClick={quickAdd}
          aria-label={`${t("addToCart")}: ${product.name[locale]}`}
        >
          {added ? <Check size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
          <span>{added ? "✓" : t("add")}</span>
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
