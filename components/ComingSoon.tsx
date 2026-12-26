"use client";

import Link from "next/link";
import { useT, type TKey } from "@/lib/i18n";

/** Placeholder for a section that is in the navigation but not built yet. */
export function ComingSoon({ title }: { title: TKey }) {
  const { t } = useT();
  return (
    <section className="flex flex-col items-start gap-5 py-6 md:py-12">
      <p className="rounded-full bg-surface-low px-4 py-2 text-[13px] text-muted">{t("comingSoon")}</p>
      <h1 className="page-title">{t(title)}</h1>
      <p className="max-w-xl text-muted md:text-lg">{t("comingSoonText")}</p>
      <Link href="/catalog" className="btn mt-2 px-8 py-4">
        {t("catalog")}
      </Link>
    </section>
  );
}
