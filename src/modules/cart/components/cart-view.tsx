"use client";

import { ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/config/business";
import { useHydrated } from "@/lib/use-hydrated";

import { cartItemTotal, removeCartItem, useCart } from "../cart-store";

/** The cart: each cake with its message and cupcakes, a remove button, the total and Checkout. */
export function CartView() {
  const items = useCart();
  const hydrated = useHydrated();

  if (!hydrated) {
    return <div aria-hidden="true" className="h-64 animate-pulse rounded-2xl bg-white-choc/70 motion-reduce:animate-none" />;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white-choc px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-blush-soft text-rose-text">
          <ShoppingBag aria-hidden="true" className="size-8" strokeWidth={1.6} />
        </span>
        <h2 className="type-title mt-5 text-cocoa">Your cart is empty</h2>
        <p className="type-body mt-2 max-w-[360px] text-cocoa-body">Pick a cake or some cupcakes and they&apos;ll wait for you here.</p>
        <Button asChild className="mt-7">
          <Link href="/cakes">Browse cakes</Link>
        </Button>
      </div>
    );
  }

  const total = items.reduce((sum, i) => sum + cartItemTotal(i), 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <ul className="flex flex-col gap-4" aria-label="Items in your cart">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 rounded-2xl border border-line bg-white p-4 sm:gap-5 sm:p-5">
            <Link
              href={item.href}
              className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-lg border-[3px] border-white-choc bg-blush-mist sm:w-28"
            >
              {item.imageKey && (
                <Image src={item.imageKey} alt={item.imageAlt ?? item.name} fill sizes="112px" className="object-cover" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <h3 className="type-caption-serif text-cocoa">
                  <Link href={item.href} className="hover:text-rose-text">
                    {item.name}
                  </Link>
                </h3>
                <p className="font-bold text-cocoa tabular-nums">{formatPrice(cartItemTotal(item))}</p>
              </div>
              <dl className="type-small mt-2 flex flex-col gap-1 text-cocoa-body">
                {item.kind === "cake" && (
                  <div className="flex gap-1.5">
                    <dt className="text-cocoa-soft">Cake:</dt>
                    <dd>{formatPrice(item.unitPrice)}</dd>
                  </div>
                )}
                {item.message && (
                  <div className="flex gap-1.5">
                    <dt className="text-cocoa-soft">Message:</dt>
                    <dd className="min-w-0 break-words">&ldquo;{item.message}&rdquo;</dd>
                  </div>
                )}
                {item.cupcakes.length > 0 && (
                  <div className="flex gap-1.5">
                    <dt className="text-cocoa-soft">Cupcakes:</dt>
                    <dd>{item.cupcakes.map((c) => `${c.quantity} ${c.name}`).join(", ")}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-auto pt-3">
                <Button
                  variant="link"
                  className="h-11 gap-1.5 text-[14px] text-cocoa-soft hover:text-danger"
                  onClick={() => removeCartItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 aria-hidden="true" className="size-4!" />
                  Remove
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside aria-label="Order summary" className="rounded-2xl bg-white-choc p-5 shadow-photo sm:p-7 lg:sticky lg:top-28">
        <div className="flex items-baseline justify-between">
          <span className="type-body text-cocoa-body">Total</span>
          <span className="type-title text-cocoa tabular-nums">{formatPrice(total)}</span>
        </div>
        <p className="type-small mt-2 text-cocoa-soft">
          {items.length === 1 ? "1 item" : `${items.length} items`}. Delivery or collection is chosen at checkout.
        </p>
        <Button asChild size="lg" className="mt-6 w-full">
          <Link href="/checkout">Checkout</Link>
        </Button>
        <Button asChild variant="link" className="mt-1 w-full">
          <Link href="/cakes">Keep browsing</Link>
        </Button>
      </aside>
    </div>
  );
}
