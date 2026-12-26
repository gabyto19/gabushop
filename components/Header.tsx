"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, CircleHelp, Menu, MessageCircle, Phone, Search, ShoppingBag, User, X } from "lucide-react";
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

const iconButton = "flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-full hover:bg-surface-low";

export function Header() {
  const { t, locale } = useT();
  const { cart } = useStore();
  const { user } = useAccount();
  const router = useRouter();
  const pathname = usePathname();
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const toggle = (p: "menu" | "search") => setPanel((cur) => (cur === p ? null : p));
  const close = () => setPanel(null);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Main navigation. "Categories" sits after Home and opens the panel, so it is rendered separately.
  const mainLinks = [
    { href: "/deals", label: t("deals") },
    { href: "/stores", label: t("stores") },
    { href: "/auction", label: t("auction") },
    { href: "/outlet", label: t("outlet") },
    { href: "/gifts", label: t("gifts") },
    { href: "/digital", label: t("digital") },
  ];
  const helpLinks = [
    { href: "/help", label: t("help"), Icon: CircleHelp },
    { href: "/contact", label: t("navContact"), Icon: Phone },
    { href: "/chat", label: t("chat"), Icon: MessageCircle },
  ];
  const toolLinks = [
    { href: "/catalog", label: t("catalog") },
    { href: "/parts", label: t("partsFinder") },
    { href: "/profile", label: t("profile") },
  ];
  const linkClass = (href: string) =>
    `whitespace-nowrap transition-colors hover:text-ink ${pathname === href ? "font-medium text-ink" : "text-muted"}`;

  return (
    <header className="sticky top-0 z-30 bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-0.5 px-4 sm:gap-2 sm:px-5 md:px-12">
        <Link href="/" onClick={close} className="mr-auto text-xl font-bold tracking-tight md:text-[22px]">
          GabuShop
        </Link>

        <nav aria-label={t("help")} className="ml-auto mr-4 hidden items-center gap-6 border-r border-line pr-6 text-[13px] lg:flex">
          {helpLinks.map(({ href, label, Icon }) => (
            <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined} className={`flex items-center gap-1.5 ${linkClass(href)}`}>
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center text-xs sm:mr-1 sm:text-[13px] md:mr-3" role="group" aria-label="Language">
          {locales.map((l, i) => (
            <span key={l.id} className="flex items-center">
              {i > 0 && <span className="text-line" aria-hidden="true">/</span>}
              <button
                type="button"
                aria-pressed={locale === l.id}
                onClick={() => update(() => ({ locale: l.id }))}
                className={`px-1.5 py-2 transition-colors hover:text-ink ${locale === l.id ? "font-semibold text-ink" : "text-muted"}`}
              >
                {l.label}
              </button>
            </span>
          ))}
        </div>

        <button type="button" className={iconButton} aria-label={t("search")} aria-expanded={panel === "search"} onClick={() => toggle("search")}>
          <Search size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <Link
          href={user ? "/profile" : "/account"}
          onClick={close}
          className={`${iconButton} hidden sm:flex`}
          aria-label={user ? user.name : t("signIn")}
          title={user ? user.name : t("signIn")}
        >
          <User size={20} strokeWidth={1.5} aria-hidden="true" />
        </Link>
        <Link href="/cart" onClick={close} className="flex h-10 shrink-0 items-center gap-1 rounded-full px-1.5 hover:bg-surface-low" aria-label={`${t("cart")}: ${count}`}>
          <ShoppingBag size={20} strokeWidth={1.5} aria-hidden="true" />
          <span className="min-w-3 text-xs font-semibold tabular-nums">{count}</span>
        </Link>
        <button type="button" className={`${iconButton} lg:hidden`} aria-label={t("menu")} aria-expanded={panel === "menu"} onClick={() => toggle("menu")}>
          {panel === "menu" ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.5} aria-hidden="true" />}
        </button>
      </div>

      <nav aria-label={t("menu")} className="mx-auto hidden h-12 max-w-[1440px] items-center gap-7 px-12 text-sm lg:flex xl:gap-9">
        <Link href="/" onClick={close} aria-current={pathname === "/" ? "page" : undefined} className={linkClass("/")}>
          {t("home")}
        </Link>
        <button
          type="button"
          aria-expanded={panel === "menu"}
          onClick={() => toggle("menu")}
          className={`flex items-center gap-1 whitespace-nowrap transition-colors hover:text-ink ${panel === "menu" ? "font-medium text-ink" : "text-muted"}`}
        >
          {t("categories")}
          <ChevronDown size={15} strokeWidth={1.5} className={`transition-transform duration-150 ${panel === "menu" ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        {mainLinks.map((l) => (
          <Link key={l.href} href={l.href} onClick={close} aria-current={pathname === l.href ? "page" : undefined} className={linkClass(l.href)}>
            {l.label}
          </Link>
        ))}
      </nav>

      {panel === "search" && (
        <div className="border-t border-line">
          <form
            role="search"
            className="mx-auto flex max-w-[1440px] items-center gap-3 px-5 py-4 md:px-12"
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
              close();
              router.push(q ? `/catalog?q=${encodeURIComponent(q)}` : "/catalog");
            }}
          >
            <Search size={20} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
            <input
              name="q"
              type="search"
              autoFocus
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none placeholder:text-outline"
            />
            <button type="submit" className="btn px-5 py-2.5">{t("search")}</button>
          </form>
        </div>
      )}

      {panel === "menu" && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line lg:max-h-[calc(100dvh-7rem)]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-8 md:px-12">
            <nav aria-label={t("menu")} className="flex flex-col gap-4 text-lg font-medium lg:hidden">
              <Link href="/" onClick={close}>{t("home")}</Link>
              {mainLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={close}>
                  {l.label}
                </Link>
              ))}
              <Link href={user ? "/profile" : "/account"} onClick={close} className="sm:hidden">
                {user ? user.name : t("signIn")}
              </Link>
            </nav>
            <nav aria-label={t("categories")}>
              <p className="mb-4 text-[13px] text-muted">{t("categories")}</p>
              <ul className="grid gap-x-8 gap-y-3 text-lg font-medium sm:grid-cols-2 md:grid-cols-4 md:text-xl">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/catalog?category=${c.id}`} onClick={close} className="hover:text-primary">
                      {c.name[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label={t("catalog")} className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6 text-sm text-muted">
              {toolLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={close} className="hover:text-ink">
                  {l.label}
                </Link>
              ))}
            </nav>
            <nav aria-label={t("help")} className="flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-sm lg:hidden">
              {helpLinks.map(({ href, label, Icon }) => (
                <Link key={href} href={href} onClick={close} className="flex items-center gap-2">
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t } = useT();
  return (
    <footer className="mt-20">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-10 text-[13px] text-muted md:flex-row md:items-center md:justify-between md:px-12">
        <p>© 2026 GabuShop · {t("priceHint")}</p>
        <nav className="flex flex-wrap gap-x-8 gap-y-2">
          <Link href="/catalog" className="hover:text-ink">{t("catalog")}</Link>
          <Link href="/parts" className="hover:text-ink">{t("partsFinder")}</Link>
          <Link href="/profile" className="hover:text-ink">{t("profile")}</Link>
          <Link href="/orders" className="hover:text-ink">{t("myOrders")}</Link>
        </nav>
      </div>
    </footer>
  );
}
