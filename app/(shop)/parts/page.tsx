"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ProductGrid } from "@/components/ProductCard";
import { emptyVehicle, isComplete, VehiclePicker, type VehicleDraft } from "@/components/VehiclePicker";
import { useT } from "@/lib/i18n";
import { useCatalog } from "@/components/CatalogProvider";
import { fitsVehicle } from "@/lib/products";
import { setProfile, uid, useStore } from "@/lib/store";

function PartsFinder() {
  const { t } = useT();
  const { profile } = useStore();
  const { products } = useCatalog();
  const garageId = useSearchParams().get("v");
  const fromGarage = profile.vehicles.find((v) => v.id === garageId);
  const [picked, setPicked] = useState<VehicleDraft>();

  // A garage vehicle from the link is the starting point until the shopper changes it.
  const draft: VehicleDraft =
    picked ?? (fromGarage ? { ...fromGarage, year: String(fromGarage.year) } : emptyVehicle);
  const vehicle = isComplete(draft) ? { ...draft, year: Number(draft.year) } : null;
  const parts = vehicle ? products.filter((p) => fitsVehicle(p, vehicle)) : [];
  const inGarage =
    vehicle &&
    profile.vehicles.some(
      (v) => v.type === vehicle.type && v.make === vehicle.make && v.model === vehicle.model && v.year === vehicle.year,
    );

  return (
    <>
      <h1 className="text-2xl font-bold md:text-3xl">{t("partsTitle")}</h1>
      <div className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 md:p-6">
        <VehiclePicker value={draft} onChange={setPicked} />
        {vehicle && (
          <button
            type="button"
            className="btn btn-ghost self-start"
            disabled={Boolean(inGarage)}
            onClick={() => setProfile((p) => ({ ...p, vehicles: [...p.vehicles, { id: uid(), ...vehicle }] }))}
          >
            {inGarage ? t("savedToGarage") : t("saveToGarage")}
          </button>
        )}
      </div>

      {!vehicle ? (
        <p className="text-muted">{t("pickVehicle")}</p>
      ) : (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">
            {t("compatibleParts")}: {vehicle.make} {vehicle.model} {vehicle.year}
            <span className="ml-2 text-base font-normal text-muted">({parts.length})</span>
          </h2>
          {parts.length ? <ProductGrid items={parts} /> : <p className="text-muted">{t("nothingFound")}</p>}
        </section>
      )}
    </>
  );
}

export default function PartsPage() {
  return (
    <Suspense>
      <PartsFinder />
    </Suspense>
  );
}
