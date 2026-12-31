"use client";

import { Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { business, formatPrice } from "@/config/business";
import type { CupcakeType } from "@/lib/data/types";

import { addCartItem } from "../cart-store";
import { cupcakeBoxLineSchema } from "../validation";
import { CupcakePicker, useCupcakeChoice } from "./cupcake-picker";

const { min, max } = business.cupcakes;

/** Cupcakes on their own: pick flavours, see the total, add the box to the cart. */
export function CupcakeBoxForm({ cupcakeTypes, imageKey }: { cupcakeTypes: CupcakeType[]; imageKey: string | null }) {
  const cupcakes = useCupcakeChoice(cupcakeTypes);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<{ count: number; price: number } | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = cupcakeBoxLineSchema.safeParse({
      kind: "cupcakes",
      cupcakes: cupcakes.chosen.map(({ cupcakeTypeId, quantity }) => ({ cupcakeTypeId, quantity })),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your choices");
      return;
    }

    addCartItem({
      kind: "cupcakes",
      cakeId: null,
      name: "Cupcake box",
      href: "/cupcakes",
      imageKey,
      imageAlt: "Cupcakes",
      unitPrice: 0,
      message: "",
      cupcakes: cupcakes.chosen,
    });
    setAdded({ count: cupcakes.total, price: cupcakes.price });
    cupcakes.reset();
  }

  return (
    <>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <fieldset>
          <legend className="type-title text-cocoa">Choose your flavours</legend>
          <p className="type-small mt-1 text-cocoa-soft">
            At least {min} of each flavour you pick, up to {max} in total. Mix and match as you like.
          </p>
          <div className="mt-4">
            <CupcakePicker cupcakeTypes={cupcakeTypes} choice={cupcakes} onStep={() => setError(null)} showDescriptions />
          </div>
        </fieldset>

        <div className="flex flex-col gap-4 border-t border-line pt-6">
          <div className="flex items-baseline justify-between">
            <span className="type-body text-cocoa-body">
              {cupcakes.total === 0 ? "Total" : `${cupcakes.total} cupcakes`}
            </span>
            <span className="type-title text-cocoa tabular-nums">{formatPrice(cupcakes.price)}</span>
          </div>
          {error && (
            <p role="alert" className="type-small text-danger">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full">
            <ShoppingBag />
            Add to cart
          </Button>
          <p className="type-small text-center text-cocoa-soft">
            You&apos;ll choose the date and delivery or collection at checkout.
          </p>
        </div>
      </form>

      <Dialog open={added !== null} onOpenChange={(open) => !open && setAdded(null)}>
        <DialogContent>
          <div className="flex flex-col items-center text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-blush-soft text-rose-text">
              <Check className="size-6" strokeWidth={2.2} />
            </span>
            <DialogTitle className="mt-4 pr-0">Added to your cart</DialogTitle>
            {added && (
              <DialogDescription className="mt-2">
                {added.count} cupcakes · {formatPrice(added.price)}
              </DialogDescription>
            )}
            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row-reverse">
              <Button asChild className="sm:flex-1">
                <Link href="/cart">View cart</Link>
              </Button>
              <DialogClose asChild>
                <Button variant="outline" className="sm:flex-1">
                  Keep browsing
                </Button>
              </DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
