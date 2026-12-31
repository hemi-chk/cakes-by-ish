"use client";

import { Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { business, formatPrice } from "@/config/business";
import type { Cake, CupcakeType } from "@/lib/data/types";

import { addCartItem, cartItemTotal } from "../cart-store";
import { cakeLineSchema } from "../validation";
import { CupcakePicker, useCupcakeChoice } from "./cupcake-picker";

const { min, max } = business.cupcakes;
const messageMax = business.cakeMessageMaxLength;

type Props = {
  cake: Pick<Cake, "id" | "name" | "price" | "imageKeys" | "imageAlt">;
  href: string;
  cupcakeTypes: CupcakeType[];
};

/**
 * The order panel on a cake page: message on the cake, optional matching cupcakes, running total and
 * Add to cart.
 */
export function AddToCartForm({ cake, href, cupcakeTypes }: Props) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const cupcakes = useCupcakeChoice(cupcakeTypes);
  const chosen = cupcakes.chosen;
  const totalCupcakes = cupcakes.total;
  const total = cartItemTotal({ unitPrice: cake.price, cupcakes: chosen });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = cakeLineSchema.safeParse({
      kind: "cake",
      cakeId: cake.id,
      message,
      cupcakes: chosen.map(({ cupcakeTypeId, quantity }) => ({ cupcakeTypeId, quantity })),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your choices");
      return;
    }

    addCartItem({
      kind: "cake",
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
    cupcakes.reset();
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
            <div className="mt-4">
              <CupcakePicker cupcakeTypes={cupcakeTypes} choice={cupcakes} onStep={() => setError(null)} />
            </div>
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
