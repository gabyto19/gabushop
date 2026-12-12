"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Search, ShoppingBag, Store, User, Wrench } from "lucide-react";
import { useAccount } from "@/lib/account";
import { useT } from "@/lib/i18n";
import { categories } from "@/lib/categories";
import { update, useStore } from "@/lib/store";
import type { Locale } from "@/lib/types";

const locales: { id: Locale; label: string }[] = [
  { id: "ka", label: "ქარ" },
  { id: "ru", label: "Рус" },
  { id: "en", label: "Eng" },
];

export function Header() {
  const { t, locale } = useT();
  const { cart } = useStore();
  const { user } = useAccount();
  const router = useRouter();
  const count = cart.reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-3 px-4 py-3 md:flex-nowrap md:gap-6 md:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Store size={20} aria-hidden="true" />
          </span>
          <span className="text-xl font-bold">GabuShop</span>
        </Link>

        <form
          role="search"
          className="relative order-3 w-full md:order-none md:max-w-2xl md:flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
            router.push(q ? `/catalog?q=${encodeURIComponent(q)}` : "/catalog");
          }}
        >
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" aria-hidden="true" />
          <input name="q" type="search" placeholder={t("searchPlaceholder")} aria-label={t("searchPlaceholder")} className="field pl-10" />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:gap-2">
          <div className="flex rounded-lg border border-line p-0.5 text-xs font-semibold" role="group" aria-label="Language">
            {locales.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={locale === l.id}
                onClick={() => update(() => ({ locale: l.id }))}
                className={`rounded-md px-2 py-1.5 ${locale === l.id ? "bg-primary text-on-primary" : "text-muted hover:bg-surface-mid"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <Link href="/parts" className="btn btn-ghost px-3" aria-label={t("partsFinder")}>
            <Wrench size={18} className="text-primary" aria-hidden="true" />
            <span className="hidden lg:inline">{t("partsFinder")}</span>
          </Link>
          <Link href={user ? "/profile" : "/account"} className="btn btn-ghost border-transparent px-3" aria-label={user ? t("profile") : t("signIn")}>
            <User size={18} aria-hidden="true" />
            <span className="hidden max-w-28 truncate lg:inline">{user ? user.name : t("signIn")}</span>
          </Link>
          <Link href="/cart" className="btn px-3" aria-label={t("cart")}>
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="hidden lg:inline">{t("cart")}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-on-primary px-1.5 text-xs text-primary">
              {count}
            </span>
          </Link>
        </div>
      </div>

      <nav aria-label={t("catalog")} className="border-t border-line">
        <div className="mx-auto flex max-w-[1360px] gap-5 overflow-x-auto px-4 py-2.5 text-sm font-semibold md:px-8">
          {categories.map((c) => (
            <Link key={c.id} href={`/catalog?category=${c.id}`} className="whitespace-nowrap hover:text-primary">
              {c.name[locale]}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  const { t } = useT();
  return (
    <footer className="mt-12 border-t border-line bg-surface-low">
      <div className="mx-auto grid max-w-[1360px] gap-6 px-4 py-8 text-sm md:grid-cols-3 md:px-8">
        <div>
          <p className="text-base font-semibold">GabuShop</p>
          <p className="mt-1 text-muted">{t("footerAbout")}</p>
          <p className="mt-1 text-muted">{t("priceHint")}</p>
        </div>
        <div className="flex flex-col gap-1">
          <Link href="/catalog" className="hover:underline">{t("catalog")}</Link>
          <Link href="/parts" className="hover:underline">{t("partsFinder")}</Link>
          <Link href="/profile" className="hover:underline">{t("profile")}</Link>
          <Link href="/orders" className="hover:underline">{t("myOrders")}</Link>
        </div>
        <p className="text-muted">© 2026 GabuShop</p>
      </div>
    </footer>
  );
}
