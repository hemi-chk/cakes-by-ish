import { Heart } from "lucide-react";
import Link from "next/link";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import type { Cake, CakeType } from "@/lib/data/types";

import { CakeCard } from "./cake-card";
import { CakeTypeNav } from "./cake-type-nav";

type Props = {
  types: CakeType[];
  cakes: Cake[];
  /** The type being shown, or null for all cakes. */
  activeType: CakeType | null;
};

/**
 * Shared view for /cakes and /cakes/[type]: blush header band with the type pills, a cream grid of
 * cakes, then a white-chocolate band pointing to custom cakes for anyone who wants their own design.
 */
export function CakeCatalog({ types, cakes, activeType }: Props) {
  const typeById = new Map(types.map((t) => [t.id, t]));
  const title = activeType ? `${activeType.name} Cakes` : "Our Cakes";
  const intro =
    activeType?.description ??
    "Pick a design you love, add a message and matching cupcakes, and we'll bake it fresh for your day.";

  return (
    <>
      <section aria-labelledby="catalog-title" className="bg-blush px-5 pt-12 pb-8 sm:px-10 lg:pt-16 lg:pb-10">
        <RevealGroup onLoad className="mx-auto flex max-w-[720px] flex-col items-center text-center">
          <RevealItem>
            <p className="type-eyebrow text-rose-text">Order online</p>
          </RevealItem>
          <RevealItem>
            <h1 id="catalog-title" className="type-display-lg mt-4">
              {title}
            </h1>
          </RevealItem>
          <RevealItem>
            <p className="type-body-lg mt-4 max-w-[560px] text-cocoa-body">{intro}</p>
          </RevealItem>
        </RevealGroup>
        <div className="mx-auto mt-8 max-w-[1240px] lg:mt-10">
          <CakeTypeNav types={types} activeSlug={activeType?.slug ?? null} />
        </div>
      </section>

      <section aria-label={`${title} to order`} className="bg-cream px-5 py-12 sm:px-10 lg:px-[min(5.5vw,80px)] lg:py-16">
        <div className="mx-auto max-w-[1240px]">
          <p className="type-small text-cocoa-soft">
            {cakes.length === 1 ? "1 design" : `${cakes.length} designs`}
          </p>
          {cakes.length > 0 ? (
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 lg:mt-6 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-12 xl:grid-cols-4">
              {cakes.map((cake, i) => {
                const type = typeById.get(cake.cakeTypeId);
                return (
                  <li key={cake.id}>
                    <CakeCard cake={cake} href={`/cakes/${type?.slug}/${cake.slug}`} priority={i < 4} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="type-body-lg mt-6 text-cocoa-body">
              No designs here yet. Try another type, or ask us for a custom cake.
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="custom-cta-title" className="bg-white-choc px-5 py-14 sm:px-10 lg:py-20">
        <RevealGroup className="mx-auto flex max-w-[560px] flex-col items-center text-center">
          <RevealItem>
            <Heart aria-hidden="true" className="size-[30px] fill-[#E9A8B3] text-[#E9A8B3]" strokeWidth={1.8} />
          </RevealItem>
          <RevealItem>
            <h2 id="custom-cta-title" className="type-display-md mt-4">
              Have your own idea?
            </h2>
          </RevealItem>
          <RevealItem>
            <p className="type-body-lg mt-4 text-cocoa-body">
              Send us a photo of the cake you&apos;re dreaming of. We&apos;ll look it over and send you a price
              before you pay anything.
            </p>
          </RevealItem>
          <RevealItem className="mt-7">
            <Button asChild>
              <Link href="/custom-cakes">Request a custom cake</Link>
            </Button>
          </RevealItem>
        </RevealGroup>
      </section>
    </>
  );
}
