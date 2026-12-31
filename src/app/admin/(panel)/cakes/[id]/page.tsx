import { ChevronLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCakeByIdForAdmin, getCakeTypes } from "@/lib/data/catalog";
import { CakeForm } from "@/modules/catalog/components/cake-form";

async function load(id: string) {
  if (!/^\d+$/.test(id)) return null;
  return getCakeByIdForAdmin(Number(id));
}

export async function generateMetadata({ params }: PageProps<"/admin/cakes/[id]">): Promise<Metadata> {
  const cake = await load((await params).id);
  return { title: cake ? `Edit ${cake.name}` : "Cake not found" };
}

export default async function EditCakePage({ params }: PageProps<"/admin/cakes/[id]">) {
  const [cake, types] = await Promise.all([load((await params).id), getCakeTypes()]);
  if (!cake) notFound();
  const typeSlug = types.find((t) => t.id === cake.cakeTypeId)?.slug;

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6">
      <div>
        <Link href="/admin/cakes" className="type-small -ml-1 inline-flex h-11 items-center gap-1 font-medium text-rose-text">
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.8} /> Cakes
        </Link>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="type-display-md">Edit {cake.name}</h1>
          {cake.available && typeSlug && (
            <Link href={`/cakes/${typeSlug}/${cake.slug}`} target="_blank" className="type-small inline-flex h-11 items-center gap-1.5 font-medium text-rose-text">
              View on site <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.8} />
            </Link>
          )}
        </div>
      </div>
      <CakeForm key={cake.id} types={types} cake={cake} />
    </div>
  );
}
