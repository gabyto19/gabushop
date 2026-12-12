"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck, FlaskConical } from "lucide-react";
import { Price } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { recordOrder, useStore } from "@/lib/store";
import type { Order } from "@/lib/types";

export default function CheckoutPage() {
  const { t, locale } = useT();
  const { cart } = useStore();
  const { user } = useAccount();
  const { bySlug: productBySlug } = useCatalog();
  const [done, setDone] = useState<Order>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const lines = cart.filter((i) => productBySlug[i.slug]);
  const total = lines.reduce((sum, i) => sum + productBySlug[i.slug].price * i.qty, 0);

  if (done) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-10 text-center">
        <CircleCheck size={56} className="text-success" aria-hidden="true" />
        <h1 className="text-2xl font-bold">{t("orderDone")}</h1>
        <p className="text-muted">
          {t("orderNumber")}: <span className="font-mono font-semibold text-ink">{done.id}</span>
        </p>
        <Price gel={done.total} className="text-xl" />
        <div className="mt-2 flex gap-2">
          <Link href="/orders" className="btn btn-ghost">{t("myOrders")}</Link>
          <Link href="/catalog" className="btn">{t("continueShopping")}</Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div>
        <p className="text-muted">{t("cartEmpty")}</p>
        <Link href="/catalog" className="btn mt-4">{t("continueShopping")}</Link>
      </div>
    );
  }

  // Mock payment: nothing is charged and card fields are never read or stored.
  // The server prices the order from its own catalog and stores it for the admin.
  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map(({ slug, size, qty }) => ({ slug, size, qty })),
          name: form.get("name"),
          phone: form.get("phone"),
          address: form.get("address"),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const order: Order = await res.json();
      recordOrder(order);
      setDone(order);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold md:text-3xl">{t("checkout")}</h1>
      <form onSubmit={pay} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
            <legend className="px-1 font-semibold">{t("contact")}</legend>
            <label className="text-sm">
              {t("fullName")}
              <input key={user?.id} name="name" required autoComplete="name" defaultValue={user?.name} className="field mt-1" />
            </label>
            <label className="text-sm">
              {t("phone")}
              <input name="phone" required type="tel" autoComplete="tel" placeholder="+995 5XX XX XX XX" className="field mt-1" />
            </label>
            <label className="text-sm">
              {t("address")}
              <input name="address" required autoComplete="street-address" className="field mt-1" />
            </label>
          </fieldset>

          <fieldset className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
            <legend className="px-1 font-semibold">{t("payment")}</legend>
            <p className="flex items-start gap-2 rounded-lg bg-warning-soft p-3 text-sm text-on-warning-soft">
              <FlaskConical size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              {t("testPayment")}
            </p>
            <label className="text-sm">
              {t("cardNumber")}
              <input readOnly value="4242 4242 4242 4242" className="field mt-1 font-mono" />
            </label>
          </fieldset>
        </div>

        <aside className="flex h-fit flex-col gap-3 rounded-card border border-line bg-card p-4">
          <ul className="flex flex-col gap-2 text-sm">
            {lines.map((i) => (
              <li key={i.slug + (i.size ?? "")} className="flex justify-between gap-3">
                <span>
                  {productBySlug[i.slug].name[locale]}
                  {i.size && ` (${i.size})`} × {i.qty}
                </span>
                <Price gel={productBySlug[i.slug].price * i.qty} />
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line pt-3 text-lg">
            <span>{t("total")}</span>
            <Price gel={total} className="text-xl" />
          </div>
          <button type="submit" className="btn py-3" disabled={busy}>{t("pay")}</button>
          {failed && <p role="alert" className="text-sm text-error">{t("orderFailed")}</p>}
        </aside>
      </form>
    </>
  );
}
