import type { FitStatus, Product, Profile, Vehicle, VehicleType } from "./types";

// Pure helpers over the catalog. The catalog itself comes from the server
// (lib/server/data.ts) and reaches client components through CatalogProvider.

export function vehicleTypeOf(p: Product): VehicleType | null {
  if (p.category === "car-parts") return "car";
  if (p.category === "moto") return "moto";
  return null;
}

/** Makes and models known from product fitment data, per vehicle type. */
export function vehicleCatalog(products: Product[], type: VehicleType): Record<string, string[]> {
  const out: Record<string, Set<string>> = {};
  for (const p of products) {
    if (vehicleTypeOf(p) !== type) continue;
    for (const f of p.fitment ?? []) (out[f.make] ??= new Set()).add(f.model);
  }
  return Object.fromEntries(
    Object.entries(out)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([make, models]) => [make, [...models].sort()]),
  );
}

export function fitsVehicle(p: Product, v: Pick<Vehicle, "type" | "make" | "model" | "year">): boolean {
  if (vehicleTypeOf(p) !== v.type) return false;
  if (p.universal) return true;
  return (p.fitment ?? []).some(
    (f) => f.make === v.make && f.model === v.model && v.year >= f.from && v.year <= f.to,
  );
}

/**
 * How a product relates to the shopper's profile.
 * Returns null when the product has nothing to match against (e.g. a charger).
 */
export function fitStatus(p: Product, profile: Profile): FitStatus | null {
  const vType = vehicleTypeOf(p);
  if (vType) {
    if (p.universal) return "fits";
    if (!p.fitment?.length) return null;
    const mine = profile.vehicles.filter((v) => v.type === vType);
    if (!mine.length) return "unknown";
    return mine.some((v) => fitsVehicle(p, v)) ? "fits" : "no";
  }
  if (p.sizes) {
    const wanted =
      p.sizes.type === "kidShoes"
        ? profile.kids.map((k) => k.shoeSize).filter(Boolean)
        : [profile.sizes[p.sizes.type]].filter(Boolean);
    if (!wanted.length) return "unknown";
    return wanted.some((s) => p.sizes!.options.includes(s)) ? "fits" : "no";
  }
  if (p.pet) {
    if (!profile.pets.length) return "unknown";
    const ok = profile.pets.some(
      (pet) => pet.type === p.pet!.type && (!p.pet!.sizes?.length || p.pet!.sizes.includes(pet.size)),
    );
    return ok ? "fits" : "no";
  }
  return null;
}

/** The size from the profile to preselect on a product page, if any. */
export function preferredSize(p: Product, profile: Profile): string | undefined {
  if (!p.sizes) return undefined;
  const wanted =
    p.sizes.type === "kidShoes" ? profile.kids.map((k) => k.shoeSize) : [profile.sizes[p.sizes.type]];
  return wanted.find((s) => p.sizes!.options.includes(s));
}

/** All photos of a product in gallery order (products saved before galleries have only `image`). */
export function productImages(p: Product): string[] {
  return p.images?.length ? p.images : p.image ? [p.image] : [];
}
