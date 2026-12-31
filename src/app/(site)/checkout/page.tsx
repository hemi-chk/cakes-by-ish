import type { Metadata } from "next";

import { Checkout } from "@/modules/orders/components/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section aria-labelledby="checkout-title" className="min-h-[60vh] bg-cream px-5 pt-10 pb-16 sm:px-10 lg:px-[min(5.5vw,80px)] lg:pt-14 lg:pb-20">
      <div className="mx-auto max-w-[1040px]">
        <p className="type-eyebrow text-rose-text">No account needed</p>
        <h1 id="checkout-title" className="type-display-lg mt-3">
          Checkout
        </h1>
        <div className="mt-8 lg:mt-10">
          <Checkout />
        </div>
      </div>
    </section>
  );
}
