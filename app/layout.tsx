import type { Metadata } from "next";
import { CatalogProvider } from "@/components/CatalogProvider";
import { getProducts } from "@/lib/server/data";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "GabuShop", template: "%s — GabuShop" },
  description: "მულტი-კატეგორიული ონლაინ მაღაზია: ტანსაცმელი, ელექტრონიკა, ავტონაწილები და სხვა.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const products = await getProducts();
  return (
    <html lang="ka" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <CatalogProvider products={products}>{children}</CatalogProvider>
      </body>
    </html>
  );
}
