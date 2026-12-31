"use client";

import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Switch as SwitchPrimitive } from "radix-ui";

import { formatPrice } from "@/config/business";
import type { Cake, CakeType } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * Admin cake list: search, filter by type, and a quick Available switch on each row so Ishani can hide
 * a cake without opening it. Tapping the row opens the editor.
 */
export function AdminCakeList({ cakes, types }: { cakes: Cake[]; types: CakeType[] }) {
  const [query, setQuery] = useState("");
  const [typeId, setTypeId] = useState<number | null>(null);
  // Local copy so the switches respond straight away. TODO(backend): setCakeAvailable(id, available).
  const [available, setAvailable] = useState<Record<number, boolean>>(() => Object.fromEntries(cakes.map((c) => [c.id, c.available])));

  const typeName = new Map(types.map((t) => [t.id, t.name]));
  const q = query.trim().toLowerCase();
  const shown = cakes.filter((c) => (typeId === null || c.cakeTypeId === typeId) && (!q || c.name.toLowerCase().includes(q)));
  const hiddenCount = cakes.filter((c) => !available[c.id]).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-cocoa-soft" strokeWidth={1.8} />
        <input
          type="search"
          aria-label="Search cakes"
          placeholder="Search cakes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full rounded-[8px] border border-line-strong bg-white pr-3.5 pl-11 text-base text-cocoa outline-none placeholder:text-cocoa-soft/70 focus-visible:border-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
        />
      </div>

      <div role="group" aria-label="Filter by cake type" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {[{ id: null, name: "All" }, ...types].map((t) => (
          <button
            key={t.id ?? "all"}
            type="button"
            aria-pressed={typeId === t.id}
            onClick={() => setTypeId(t.id)}
            className={cn(
              "inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-[14px] font-medium whitespace-nowrap transition-colors",
              typeId === t.id ? "border-rose bg-rose text-white" : "border-line-strong bg-white text-cocoa hover:bg-blush-mist",
            )}
          >
            {t.name}
          </button>
        ))}
      </div>

      <p className="type-small text-cocoa-soft" aria-live="polite">
        {shown.length === 1 ? "1 cake" : `${shown.length} cakes`}
        {hiddenCount > 0 && typeId === null && !q && ` · ${hiddenCount} hidden`}
      </p>

      {shown.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {shown.map((cake) => {
            const on = available[cake.id];
            return (
              <li key={cake.id} className="flex items-center gap-3 pr-3 sm:gap-4 sm:pr-4">
                <Link href={`/admin/cakes/${cake.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-3 hover:bg-blush-mist/60 sm:gap-4 sm:pl-4">
                  <span className={cn("relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-lg bg-blush-mist", !on && "opacity-50")}>
                    {cake.imageKeys[0] && (
                      // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                      <img src={cake.imageKeys[0]} alt="" className="size-full object-cover" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cn("truncate font-medium", on ? "text-cocoa" : "text-cocoa-soft")}>{cake.name}</span>
                      {cake.featured && <span className="shrink-0 rounded-full bg-blush-soft px-2 py-0.5 text-[11px] font-bold text-rose-text">Popular</span>}
                    </span>
                    <span className="type-small block text-cocoa-soft">
                      {typeName.get(cake.cakeTypeId)} · {formatPrice(cake.price)}
                      {!on && " · Hidden"}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="hidden size-5 shrink-0 text-cocoa-soft sm:block" strokeWidth={1.8} />
                </Link>
                <SwitchPrimitive.Root
                  checked={on}
                  onCheckedChange={(v) => setAvailable((prev) => ({ ...prev, [cake.id]: v }))}
                  aria-label={`${cake.name} available`}
                  className="inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-[#A3868B] p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa data-[state=checked]:bg-rose"
                >
                  <SwitchPrimitive.Thumb className="block size-6 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-5 motion-reduce:transition-none" />
                </SwitchPrimitive.Root>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="type-body rounded-2xl border border-dashed border-line-strong bg-white/60 p-8 text-center text-cocoa-body">
          No cakes match. Try another search or type.
        </p>
      )}
    </div>
  );
}
