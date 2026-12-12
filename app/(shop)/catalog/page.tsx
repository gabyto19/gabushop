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
      <h1 className="text-2xl font-bold md:text-3xl">
        {category ? categories.find((c) => c.id === category)?.name[locale] : t("catalog")}
        <span className="ml-2 text-base font-normal text-muted">
          {items.length} {t("results")}
        </span>
      </h1>

      <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-card p-3">
        <select className="field w-auto" value={category} onChange={(e) => set("category", e.target.value)} aria-label={t("allCategories")}>
          <option value="">{t("allCategories")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name[locale]}
            </option>
          ))}
        </select>
        <select className="field w-auto" value={sort} onChange={(e) => set("sort", e.target.value === "pop" ? "" : e.target.value)} aria-label={t("sort")}>
          <option value="pop">{t("sortPop")}</option>
          <option value="asc">{t("sortPriceAsc")}</option>
          <option value="desc">{t("sortPriceDesc")}</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={inStock} onChange={(e) => set("stock", e.target.checked ? "1" : "")} className="h-4 w-4 accent-primary" />
          {t("onlyInStock")}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyFits} onChange={(e) => set("fits", e.target.checked ? "1" : "")} className="h-4 w-4 accent-primary" />
          {t("onlyFits")}
        </label>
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
