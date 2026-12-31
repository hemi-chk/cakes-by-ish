"use client";

import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { business, formatPrice } from "@/config/business";
import type { Cake, CupcakeType } from "@/lib/data/types";

import { addCartItem, cartItemTotal } from "../cart-store";
import { cakeLineSchema } from "../validation";

const { min, max } = business.cupcakes;
const messageMax = business.cakeMessageMaxLength;

type Props = {
  cake: Pick<Cake, "id" | "name" | "price" | "imageKeys" | "imageAlt">;
  href: string;
  cupcakeTypes: CupcakeType[];
};

/**
 * The order panel on a cake page: message on the cake, optional matching cupcakes, running total and
 * Add to cart. Each flavour jumps straight from 0 to the minimum (and back), so the customer can never
 * pick a number the bakery won't make.
 */
export function AddToCartForm({ cake, href, cupcakeTypes }: Props) {
  const [message, setMessage] = useState("");
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const totalCupcakes = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const chosen = cupcakeTypes
    .filter((t) => (quantities[t.id] ?? 0) > 0)
    .map((t) => ({ cupcakeTypeId: t.id, name: t.name, unitPrice: t.price, quantity: quantities[t.id] }));
  const total = cartItemTotal({ unitPrice: cake.price, cupcakes: chosen });

  function step(id: number, direction: 1 | -1) {
    setError(null);
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      let next = current + direction;
      if (direction === 1 && current === 0) next = min;
      if (direction === -1 && current <= min) next = 0;
      return { ...prev, [id]: next };
    });
  }

  function canIncrease(id: number) {
    const current = quantities[id] ?? 0;
    return totalCupcakes + (current === 0 ? min : 1) <= max;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = cakeLineSchema.safeParse({
      cakeId: cake.id,
      message,
      cupcakes: chosen.map(({ cupcakeTypeId, quantity }) => ({ cupcakeTypeId, quantity })),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your choices");
      return;
    }

    addCartItem({
      cakeId: cake.id,
      name: cake.name,
      href,
      imageKey: cake.imageKeys[0] ?? null,
      imageAlt: cake.imageAlt,
      unitPrice: cake.price,
      message: parsed.data.message,
      cupcakes: chosen,
    });
    setAdded(true);
  }

  function reset() {
    setMessage("");
    setQuantities({});
    setError(null);
  }

  const left = messageMax - message.length;

  return (
    <>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
        <Field
          label="Message on the cake (optional)"
          placeholder="Happy Birthday Amara"
          value={message}
          maxLength={messageMax}
          onChange={(e) => {
            setError(null);
            setMessage(e.target.value);
          }}
          helper={left === messageMax ? `Up to ${messageMax} characters` : `${left} ${left === 1 ? "character" : "characters"} left`}
        />

        {cupcakeTypes.length > 0 && (
          <fieldset>
            <legend className="text-sm font-medium text-cocoa">Matching cupcakes (optional)</legend>
            <p className="type-small mt-1 text-cocoa-soft">
              At least {min} of each flavour, up to {max} in total.
            </p>
            <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
              {cupcakeTypes.map((t) => {
                const qty = quantities[t.id] ?? 0;
                return (
                  <li key={t.id} className="flex items-center justify-between gap-4 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="font-medium text-cocoa">{t.name}</p>
                      <p className="type-small text-cocoa-soft">{formatPrice(t.price)} each</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={`${t.name} cupcakes`}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={qty <= min ? `Remove ${t.name} cupcakes` : `One less ${t.name}`}
                        disabled={qty === 0}
                        onClick={() => step(t.id, -1)}
                      >
                        <Minus />
                      </Button>
                      <output aria-live="polite" className="w-8 text-center text-base font-bold text-cocoa tabular-nums">
                        {qty}
                      </output>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={qty === 0 ? `Add ${min} ${t.name} cupcakes` : `One more ${t.name}`}
                        disabled={!canIncrease(t.id)}
                        onClick={() => step(t.id, 1)}
                      >
                        <Plus />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {totalCupcakes > 0 && (
              <p className="type-small mt-2 text-cocoa-soft">
                {totalCupcakes} cupcakes · {formatPrice(total - cake.price)}
              </p>
            )}
          </fieldset>
        )}

        <div className="flex flex-col gap-4 border-t border-line pt-6">
          <div className="flex items-baseline justify-between">
            <span className="type-body text-cocoa-body">Total</span>
            <span className="type-title text-cocoa">{formatPrice(total)}</span>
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

      <Dialog
        open={added}
        onOpenChange={(open) => {
          setAdded(open);
          if (!open) reset();
        }}
      >
        <DialogContent>
          <div className="flex flex-col items-center text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-blush-soft text-rose-text">
              <Check className="size-6" strokeWidth={2.2} />
            </span>
            <DialogTitle className="mt-4">Added to your cart</DialogTitle>
            <DialogDescription className="mt-2">
              {cake.name}
              {chosen.length > 0 && ` with ${totalCupcakes} cupcakes`} · {formatPrice(total)}
            </DialogDescription>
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
