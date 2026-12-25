import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAvailableCakes, getCakeTypeBySlug, getCakeTypes } from "@/lib/data/catalog";
import { CakeCatalog } from "@/modules/catalog/components/cake-catalog";

// One page per cake type, built ahead of time. Unknown types 404.
// TODO(backend): once types come from D1, drop dynamicParams = false so new types work without a rebuild.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCakeTypes()).map((t) => ({ type: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/cakes/[type]">): Promise<Metadata> {
  const type = await getCakeTypeBySlug((await params).type);
  return type ? { title: `${type.name} cakes`, description: type.description ?? undefined } : {};
}

export default async function CakeTypePage({ params }: PageProps<"/cakes/[type]">) {
  const type = await getCakeTypeBySlug((await params).type);
  if (!type) notFound();

  const [types, cakes] = await Promise.all([getCakeTypes(), getAvailableCakes(type.id)]);
  return <CakeCatalog types={types} cakes={cakes} activeType={type} />;
}
