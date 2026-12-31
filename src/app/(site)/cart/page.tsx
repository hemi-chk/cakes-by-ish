import type { Metadata } from "next";

import { CartView } from "@/modules/cart/components/cart-view";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <section aria-labelledby="cart-title" className="min-h-[60vh] bg-cream px-5 pt-10 pb-16 sm:px-10 lg:px-[min(5.5vw,80px)] lg:pt-14 lg:pb-20">
      <div className="mx-auto max-w-[1040px]">
        <h1 id="cart-title" className="type-display-lg">
          Your cart
        </h1>
        <div className="mt-8 lg:mt-10">
          <CartView />
        </div>
      </div>
    </section>
  );
}
