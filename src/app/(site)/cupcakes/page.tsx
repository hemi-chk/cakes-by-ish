import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { getAvailableCupcakeTypes } from "@/lib/data/catalog";
import { CupcakeBoxForm } from "@/modules/cart/components/cupcake-box-form";

export const metadata: Metadata = {
  title: "Cupcakes",
  description: "Order a box of freshly baked cupcakes. Mix and match your favourite flavours.",
};

const photo = "/images/cupcakes-trio.jpg";

export default async function CupcakesPage() {
  const cupcakeTypes = await getAvailableCupcakeTypes();

  return (
    <>
      <section aria-labelledby="cupcakes-title" className="bg-blush px-5 pt-12 pb-10 sm:px-10 lg:pt-16 lg:pb-12">
        <RevealGroup onLoad className="mx-auto flex max-w-[720px] flex-col items-center text-center">
          <RevealItem>
            <p className="type-eyebrow text-rose-text">Order online</p>
          </RevealItem>
          <RevealItem>
            <h1 id="cupcakes-title" className="type-display-lg mt-4">
              Cupcakes
            </h1>
          </RevealItem>
          <RevealItem>
            <p className="type-body-lg mt-4 max-w-[560px] text-cocoa-body">
              Freshly baked and piped by hand. Pick your flavours and build a box for any occasion.
            </p>
          </RevealItem>
        </RevealGroup>
      </section>

      <section aria-label="Build your cupcake box" className="bg-cream px-5 py-12 sm:px-10 lg:px-[min(5.5vw,80px)] lg:py-16">
        <div className="mx-auto grid max-w-[1140px] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-14">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-[6px] border-white-choc bg-blush-mist shadow-photo lg:sticky lg:top-28 lg:self-start">
            <Image
              src={photo}
              alt="Three cupcakes on a white plate, piped with peach and mint green buttercream roses and pearl sprinkles"
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <div className="rounded-2xl bg-white-choc p-5 sm:p-7">
              {cupcakeTypes.length > 0 ? (
                <CupcakeBoxForm cupcakeTypes={cupcakeTypes} imageKey={photo} />
              ) : (
                <p className="type-body text-cocoa-body">No cupcakes available right now. Please check back soon.</p>
              )}
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <p className="type-small text-cocoa-soft">
                Have your own design in mind?{" "}
                <Link href="/custom-cakes?type=cupcakes" className="font-medium text-rose-text underline underline-offset-4">
                  Request custom cupcakes
                </Link>
              </p>
              <p className="type-small text-cocoa-soft">
                Want cupcakes to match a cake?{" "}
                <Link href="/cakes" className="font-medium text-rose-text underline underline-offset-4">
                  Add them on any cake&apos;s page
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
