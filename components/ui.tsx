"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { useT, type TKey } from "@/lib/i18n";
import { categoryById } from "@/lib/categories";
import { fitStatus } from "@/lib/products";
import { update, useStore, useUsdRate } from "@/lib/store";
import type { FitStatus, Product } from "@/lib/types";

/** Price in the active currency. Clicking it switches GEL <-> USD everywhere. */
export function Price({ gel, className = "" }: { gel: number; className?: string }) {
  const { currency } = useStore();
  const rate = useUsdRate();
  const { t } = useT();
  const text = currency === "GEL" ? `${gel.toFixed(2)} ₾` : `$${(gel / rate).toFixed(2)}`;
  return (
    <button
      type="button"
      title={t("priceHint")}
      onClick={() => update((s) => ({ currency: s.currency === "GEL" ? "USD" : "GEL" }))}
      className={`cursor-pointer whitespace-nowrap font-semibold tabular-nums hover:text-primary ${className}`}
    >
      {text}
    </button>
  );
}

/** Placeholder visual until real product photos arrive from the parser. */
export function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  if (product.image) {
    // Admin-supplied photo URLs can be on any host, so next/image is not used here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt="" loading="lazy" className={`aspect-square object-cover ${className}`} />;
  }
  return (
    <div
      className={`flex aspect-square flex-col items-center justify-center gap-1 p-4 text-center text-white ${className}`}
      style={{ background: categoryById[product.category]?.color ?? "#476363" }}
      aria-hidden="true"
    >
      <span className="text-lg font-bold md:text-xl">{product.brand}</span>
      <span className="font-mono text-[11px] opacity-70">#{String(product.id).padStart(5, "0")}</span>
    </div>
  );
}

const fitKeys: Record<"car" | "size" | "pet", Record<FitStatus, TKey>> = {
  car: { fits: "fitsCar", no: "noCar", unknown: "unknownCar" },
  size: { fits: "fitsSize", no: "noSize", unknown: "unknownSize" },
  pet: { fits: "fitsPet", no: "noPet", unknown: "unknownPet" },
};

const fitStyle: Record<FitStatus, string> = {
  fits: "bg-success-soft text-on-success-soft",
  no: "bg-error-soft text-on-error-soft",
  unknown: "bg-surface-mid text-muted",
};

/** "Fits your vehicle / size / pet" hint based on the shopper's profile. */
export function FitBadge({ product }: { product: Product }) {
  const { profile } = useStore();
  const { t } = useT();
  const status = fitStatus(product, profile);
  if (!status) return null;
  const kind = product.sizes ? "size" : product.pet ? "pet" : "car";
  const Icon = status === "fits" ? Check : status === "no" ? X : CircleHelp;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${fitStyle[status]}`}>
      <Icon size={13} aria-hidden="true" />
      {t(fitKeys[kind][status])}
    </span>
  );
}

export function StockBadge({ product }: { product: Product }) {
  const { t } = useT();
  return product.stock > 0 ? (
    <span className="text-xs font-medium text-success">{t("inStock")}</span>
  ) : (
    <span className="text-xs font-medium text-error">{t("outOfStock")}</span>
  );
}
