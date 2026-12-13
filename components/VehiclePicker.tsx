"use client";

import { useT } from "@/lib/i18n";
import { vehicleCatalog } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import type { VehicleType } from "@/lib/types";

export interface VehicleDraft {
  type: VehicleType;
  make: string;
  model: string;
  year: string;
}

export const emptyVehicle: VehicleDraft = { type: "car", make: "", model: "", year: "" };
export const isComplete = (v: VehicleDraft) => Boolean(v.make && v.model && v.year);

const years = Array.from({ length: 27 }, (_, i) => String(2026 - i));

/** Type -> make -> model -> year selector, shared by the garage and the parts finder. */
export function VehiclePicker({ value, onChange }: { value: VehicleDraft; onChange: (v: VehicleDraft) => void }) {
  const { t } = useT();
  const { products } = useCatalog();
  const catalog = vehicleCatalog(products, value.type);

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <label className="flex flex-col justify-end text-[13px] text-muted">
        {t("car")} / {t("moto")}
        <select className="field mt-1.5 text-ink" value={value.type} onChange={(e) => onChange({ ...emptyVehicle, type: e.target.value as VehicleType })}>
          <option value="car">{t("car")}</option>
          <option value="moto">{t("moto")}</option>
        </select>
      </label>
      <label className="flex flex-col justify-end text-[13px] text-muted">
        {t("make")}
        <select className="field mt-1.5 text-ink" value={value.make} onChange={(e) => onChange({ ...value, make: e.target.value, model: "" })}>
          <option value="">—</option>
          {Object.keys(catalog).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col justify-end text-[13px] text-muted">
        {t("model")}
        <select className="field mt-1.5 text-ink" value={value.model} disabled={!value.make} onChange={(e) => onChange({ ...value, model: e.target.value })}>
          <option value="">—</option>
          {(catalog[value.make] ?? []).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col justify-end text-[13px] text-muted">
        {t("year")}
        <select className="field mt-1.5 text-ink" value={value.year} onChange={(e) => onChange({ ...value, year: e.target.value })}>
          <option value="">—</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
