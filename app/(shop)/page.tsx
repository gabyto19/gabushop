"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { categories } from "@/lib/categories";
import { fitStatus } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { t, locale } = useT();
  const { profile } = useStore();
  const { products } = useCatalog();

  // Products that match the profile (universal parts alone are not a personal match).
  const forYou = products
    .filter((p) => p.stock > 0 && !p.universal && fitStatus(p, profile) === "fits")
    .slice(0, 8);
  const popular = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 8);

  return (
    <>
      <section className="rounded-card bg-primary p-6 text-on-primary md:p-10">
        <h1 className="max-w-2xl text-2xl font-bold md:text-4xl">{t("heroTitle")}</h1>
        <p className="mt-3 max-w-xl opacity-90">{t("heroText")}</p>
        <Link href="/profile" className="btn mt-5 bg-on-primary text-primary">
          {t("heroCta")}
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/catalog?category=${c.id}`}
            className="flex items-center gap-2 rounded-card border border-line bg-card p-3 text-[13px] font-semibold hover:border-primary sm:gap-3 sm:text-sm"
          >
            <span className="h-6 w-6 shrink-0 rounded-full sm:h-8 sm:w-8" style={{ background: c.color }} aria-hidden="true" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{c.name[locale]}</span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold md:text-2xl">{t("forYou")}</h2>
        {forYou.length ? (
          <ProductGrid items={forYou} />
        ) : (
          <p className="rounded-card border border-dashed border-line p-6 text-muted">
            {t("forYouEmpty")}{" "}
            <Link href="/profile" className="font-semibold text-primary underline">
              {t("heroCta")}
            </Link>
          </p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold md:text-2xl">{t("catalog")}</h2>
          <Link href="/catalog" className="text-sm font-semibold text-primary hover:underline">
            {t("seeAll")} →
          </Link>
        </div>
        <ProductGrid items={popular} />
      </section>
    </>
  );
}
