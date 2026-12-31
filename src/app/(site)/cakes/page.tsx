import type { Metadata } from "next";

import { getAvailableCakes, getCakeTypes } from "@/lib/data/catalog";
import { CakeCatalog } from "@/modules/catalog/components/cake-catalog";

export const metadata: Metadata = {
  title: "Cakes",
  description: "Birthday, anniversary and celebration cakes made to order in Bletchley, Milton Keynes.",
};

export default async function CakesPage() {
  const [types, cakes] = await Promise.all([getCakeTypes(), getAvailableCakes()]);
  return <CakeCatalog types={types} cakes={cakes} activeType={null} />;
}
