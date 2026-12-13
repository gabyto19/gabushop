"use client";

import Link from "next/link";
import { Baby, Bike, Car, Cpu, PawPrint, Shirt, Sofa, type LucideIcon } from "lucide-react";
import { ProductGrid } from "@/components/ProductCard";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { categories } from "@/lib/categories";
import { fitStatus } from "@/lib/products";
import { useStore } from "@/lib/store";

const categoryIcons: Record<string, LucideIcon> = {
  clothing: Shirt,
  electronics: Cpu,
  "car-parts": Car,
  moto: Bike,
  kids: Baby,
  pets: PawPrint,
  home: Sofa,
};

export default function HomePage() {
  const { t, locale } = useT();
  const { profile } = useStore();
  const { products } = useCatalog();

  // Products that match the profile (universal parts alone are not a personal match).
  const forYou = products
    .filter((p) => p.stock > 0 && !p.universal && fitStatus(p, profile) === "fits")
    .slice(0, 4);
  const popular = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 8);

  return (
    <>
      <section className="rounded-3xl bg-surface-low px-6 py-14 md:px-16 md:py-28">
        <h1 className="max-w-3xl text-[34px] font-bold leading-[1.18] tracking-tight md:text-[64px]">{t("heroTitle")}</h1>
        <p className="mt-5 max-w-xl text-muted md:text-lg">{t("heroText")}</p>
        <Link href="/profile" className="btn mt-8 px-8 py-4">
          {t("heroCta")}
        </Link>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-bold md:text-[28px]">{t("categories")}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-7 lg:gap-x-5">
          {categories.map((c) => {
            const Icon = categoryIcons[c.id] ?? Shirt;
            return (
              <Link key={c.id} href={`/catalog?category=${c.id}`} className="group flex flex-col gap-3">
                <span className="flex aspect-square items-center justify-center rounded-card bg-surface-low text-ink transition-colors duration-150 group-hover:bg-surface-mid">
                  <Icon size={40} strokeWidth={1} aria-hidden="true" />
                </span>
                <span className="text-sm [overflow-wrap:anywhere]">{c.name[locale]}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-bold md:text-[28px]">{t("forYou")}</h2>
        {forYou.length ? (
          <ProductGrid items={forYou} />
        ) : (
          <p className="max-w-xl text-muted">
            {t("forYouEmpty")}{" "}
            <Link href="/profile" className="font-medium text-primary hover:underline">
              {t("heroCta")}
            </Link>
          </p>
        )}
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold md:text-[28px]">{t("catalog")}</h2>
          <Link href="/catalog" className="shrink-0 text-sm text-muted hover:text-ink">
            {t("seeAll")}
          </Link>
        </div>
        <ProductGrid items={popular} />
      </section>
    </>
  );
}
