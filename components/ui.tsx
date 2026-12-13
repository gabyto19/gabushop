"use client";

import { useT, type TKey } from "@/lib/i18n";
import { fitStatus } from "@/lib/products";
import { update, useStore, useUsdRate } from "@/lib/store";
import type { FitStatus, Product } from "@/lib/types";

/** Whole amounts are shown without decimals ("389 ₾"). */
const amount = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/** Price in the active currency. Clicking it switches GEL <-> USD everywhere. */
export function Price({ gel, className = "" }: { gel: number; className?: string }) {
  const { currency } = useStore();
  const rate = useUsdRate();
  const { t } = useT();
  const text = currency === "GEL" ? `${amount(gel)} ₾` : `$${(gel / rate).toFixed(2)}`;
  return (
    <button
      type="button"
      title={t("priceHint")}
      onClick={() => update((s) => ({ currency: s.currency === "GEL" ? "USD" : "GEL" }))}
      className={`cursor-pointer whitespace-nowrap tabular-nums transition-colors hover:text-primary ${className}`}
    >
      {text}
    </button>
  );
}

/** Product photo on a soft grey tile; the brand name stands in until a photo is added. */
export function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  if (product.image) {
    // Admin-supplied photo URLs can be on any host, so next/image is not used here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt="" loading="lazy" className={`aspect-square bg-surface-low object-cover ${className}`} />;
  }
  return (
    <div
      className={`flex aspect-square items-center justify-center bg-surface-low p-4 text-center font-semibold tracking-tight text-outline ${className}`}
      aria-hidden="true"
    >
      {product.brand}
    </div>
  );
}

const fitKeys: Record<"car" | "size" | "pet", Record<FitStatus, TKey>> = {
  car: { fits: "fitsCar", no: "noCar", unknown: "unknownCar" },
  size: { fits: "fitsSize", no: "noSize", unknown: "unknownSize" },
  pet: { fits: "fitsPet", no: "noPet", unknown: "unknownPet" },
};

/**
 * Quiet "fits you" hint based on the shopper's profile: a dot and a line of text.
 * The short form (product cards) says only whether it fits; the full form explains why.
 */
export function FitBadge({ product, full = false }: { product: Product; full?: boolean }) {
  const { profile } = useStore();
  const { t } = useT();
  const status = fitStatus(product, profile);
  if (!status || (!full && status === "unknown")) return null;
  const kind = product.sizes ? "size" : product.pet ? "pet" : "car";
  const text = full ? t(fitKeys[kind][status]) : t(status === "fits" ? "fits" : "notFits");
  return (
    <span className={`inline-flex items-center gap-2 ${full ? "text-sm" : "text-xs"} ${status === "fits" ? "text-primary" : "text-muted"}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status === "fits" ? "bg-primary" : "bg-outline"}`} aria-hidden="true" />
      {text}
    </span>
  );
}

export function StockBadge({ product }: { product: Product }) {
  const { t } = useT();
  return product.stock > 0 ? (
    <span className="text-sm text-muted">{t("inStock")}</span>
  ) : (
    <span className="text-sm text-error">{t("outOfStock")}</span>
  );
}
