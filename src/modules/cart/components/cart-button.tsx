"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { useCart } from "../cart-store";

/** Header cart icon with a rose badge showing how many items are in the cart. */
export function CartButton() {
  const count = useCart().length;
  const label = count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <Button asChild variant="ghost" size="icon" aria-label={label} className="relative">
      <Link href="/cart">
        <ShoppingBag className="size-6!" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose px-1 text-[11px] leading-none font-bold tracking-normal text-white"
          >
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}
