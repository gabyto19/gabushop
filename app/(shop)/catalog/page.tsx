"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/ProductCard";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { categories } from "@/lib/categories";
import { fitStatus } from "@/lib/products";
import { useStore } from "@/lib/store";

function Catalog() {
  const { t, locale } = useT();
  const { profile } = useStore();
  const { products } = useCatalog();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const category = params.get("category") ?? "";
  const q = (params.get("q") ?? "").toLowerCase();
  const inStock = params.get("stock") === "1";
  const onlyFits = params.get("fits") === "1";
  const sort = params.get("sort") ?? "pop";

  // Filters live in the URL so results can be shared and survive reloads.
  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  const items = products
    .filter((p) => !category || p.category === category)
    .filter((p) => !q || [p.brand, ...Object.values(p.name)].some((s) => s.toLowerCase().includes(q)))
    .filter((p) => !inStock || p.stock > 0)
    .filter((p) => !onlyFits || fitStatus(p, profile) !== "no")
    .sort((a, b) =>
      sort === "asc" ? a.price - b.price : sort === "desc" ? b.price - a.price : b.reviews - a.reviews,
    );

  return (
    <>
      <div className="flex flex-col gap-6 md:gap-8">
        <div>
          <h1 className="page-title">
            {category ? categories.find((c) => c.id === category)?.name[locale] : t("catalog")}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {items.length} {t("results")}
          </p>
        </div>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
          <button type="button" className="chip" aria-pressed={!category} onClick={() => set("category", "")}>
            {t("all")}
          </button>
          <button type="button" className="chip" aria-pressed={onlyFits} onClick={() => set("fits", onlyFits ? "" : "1")}>
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            {t("onlyFits")}
          </button>
          <button type="button" className="chip" aria-pressed={inStock} onClick={() => set("stock", inStock ? "" : "1")}>
            {t("onlyInStock")}
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={category === c.id} onClick={() => set("category", category === c.id ? "" : c.id)}>
              {c.name[locale]}
            </button>
          ))}
          <select
            className="chip cursor-pointer md:ml-auto"
            value={sort}
            onChange={(e) => set("sort", e.target.value === "pop" ? "" : e.target.value)}
            aria-label={t("sort")}
          >
            <option value="pop">{t("sortPop")}</option>
            <option value="asc">{t("sortPriceAsc")}</option>
            <option value="desc">{t("sortPriceDesc")}</option>
          </select>
        </div>
      </div>

      {items.length ? <ProductGrid items={items} /> : <p className="text-muted">{t("nothingFound")}</p>}
    </>
  );
}

export default function CatalogPage() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}
