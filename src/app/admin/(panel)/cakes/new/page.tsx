import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { getCakeTypes } from "@/lib/data/catalog";
import { CakeForm } from "@/modules/catalog/components/cake-form";

export const metadata: Metadata = { title: "Add a cake" };

export default async function NewCakePage() {
  const types = await getCakeTypes();
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6">
      <div>
        <Link href="/admin/cakes" className="type-small -ml-1 inline-flex h-11 items-center gap-1 font-medium text-rose-text">
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.8} /> Cakes
        </Link>
        <h1 className="type-display-md">Add a cake</h1>
      </div>
      <CakeForm types={types} />
    </div>
  );
}
