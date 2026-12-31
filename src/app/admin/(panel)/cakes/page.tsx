import { CircleCheck, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getAllCakesForAdmin, getCakeTypes } from "@/lib/data/catalog";
import { AdminCakeList } from "@/modules/catalog/components/admin-cake-list";

export const metadata: Metadata = { title: "Cakes" };

export default async function AdminCakesPage({ searchParams }: PageProps<"/admin/cakes">) {
  const params = await searchParams;
  const [cakes, types] = await Promise.all([getAllCakesForAdmin(), getCakeTypes()]);
  const saved = typeof params.saved === "string" ? params.saved : null;
  const deleted = typeof params.deleted === "string" ? params.deleted : null;
  const notice = saved ? `${saved} saved` : deleted ? `${deleted} deleted` : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-display-md">Cakes</h1>
          <p className="type-small mt-1 text-cocoa-soft">Tap a cake to edit it. Use the switch to show or hide it on the site.</p>
        </div>
        <Button asChild>
          <Link href="/admin/cakes/new">
            <Plus /> Add a cake
          </Link>
        </Button>
      </div>

      {notice && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-success-bg px-4 py-3 text-sm font-medium text-success">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.8} />
          {notice}
        </p>
      )}

      <AdminCakeList cakes={cakes} types={types} />
    </div>
  );
}
