import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/server/data";
import { ProductView } from "./ProductView";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProducts()).find((x) => x.slug === slug);
  return p ? { title: `${p.brand} ${p.name.ka}` } : {};
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  if (!(await getProducts()).some((p) => p.slug === slug)) notFound();
  return <ProductView slug={slug} />;
}
