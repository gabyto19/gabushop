"use client";

import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/lib/types";

interface Catalog {
  products: Product[];
  bySlug: Record<string, Product>;
}

const CatalogContext = createContext<Catalog>({ products: [], bySlug: {} });

/** Hands the server-loaded catalog to every client component. */
export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const value = useMemo(
    () => ({ products, bySlug: Object.fromEntries(products.map((p) => [p.slug, p])) }),
    [products],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
