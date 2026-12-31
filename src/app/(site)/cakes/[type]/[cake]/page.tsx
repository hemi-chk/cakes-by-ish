import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatPrice } from "@/config/business";
import { getAvailableCakes, getAvailableCupcakeTypes, getCakeBySlugs, getCakePaths } from "@/lib/data/catalog";
import { AddToCartForm } from "@/modules/cart/components/add-to-cart-form";
import { CakeCard } from "@/modules/catalog/components/cake-card";

// One page per cake, built ahead of time. Unknown or unavailable cakes 404.
// TODO(backend): once cakes come from D1, drop dynamicParams = false so new cakes work without a rebuild.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getCakePaths();
}

export async function generateMetadata({ params }: PageProps<"/cakes/[type]/[cake]">): Promise<Metadata> {
  const { type, cake } = await params;
  const found = await getCakeBySlugs(type, cake);
  if (!found) return {};
  return { title: found.cake.name, description: found.cake.description ?? undefined };
}

export default async function CakePage({ params }: PageProps<"/cakes/[type]/[cake]">) {
  const { type: typeSlug, cake: cakeSlug } = await params;
  const found = await getCakeBySlugs(typeSlug, cakeSlug);
  if (!found) notFound();
  const { cake, type } = found;

  const [cupcakeTypes, sameType] = await Promise.all([getAvailableCupcakeTypes(), getAvailableCakes(type.id)]);
  const more = sameType.filter((c) => c.id !== cake.id).slice(0, 4);
  const href = `/cakes/${type.slug}/${cake.slug}`;
  const photo = cake.imageKeys[0];

  return (
    <>
      <section aria-labelledby="cake-title" className="bg-cream px-5 pt-6 pb-14 sm:px-10 lg:px-[min(5.5vw,80px)] lg:pt-10 lg:pb-20">
        <div className="mx-auto max-w-[1140px]">
          <Link
            href={`/cakes/${type.slug}`}
            className="type-small -ml-1 inline-flex h-11 items-center gap-1 rounded-[4px] pr-2 font-medium text-rose-text hover:text-[#6E3540]"
          >
            <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.8} />
            {type.name} cakes
          </Link>

          <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-[6px] border-white-choc bg-blush-mist shadow-photo lg:sticky lg:top-28 lg:self-start">
              {photo && (
                <Image
                  src={photo}
                  alt={cake.imageAlt ?? cake.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              )}
              {cake.featured && (
                <span className="absolute top-4 left-4 rounded-full bg-white-choc/95 px-3 py-1 text-[13px] font-medium text-rose-text">
                  Popular
                </span>
              )}
            </div>

            <div>
              <p className="type-eyebrow text-rose-text">{type.name}</p>
              <h1 id="cake-title" className="type-display-lg mt-3">
                {cake.name}
              </h1>
              <p className="type-title mt-3 text-rose-text">{formatPrice(cake.price)}</p>
              {cake.description && <p className="type-body-lg mt-4 text-cocoa-body">{cake.description}</p>}

              <div className="mt-8 rounded-2xl bg-white-choc p-5 sm:p-7">
                <AddToCartForm
                  cake={{ id: cake.id, name: cake.name, price: cake.price, imageKeys: cake.imageKeys, imageAlt: cake.imageAlt }}
                  href={href}
                  cupcakeTypes={cupcakeTypes}
                />
              </div>

              <p className="type-small mt-5 text-cocoa-soft">
                Want something a little different?{" "}
                <Link href="/custom-cakes" className="font-medium text-rose-text underline underline-offset-4">
                  Request a custom cake
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="bg-blush px-5 py-14 sm:px-10 lg:px-[min(5.5vw,80px)] lg:py-20">
          <div className="mx-auto max-w-[1240px]">
            <h2 id="more-title" className="type-display-md text-center">
              More {type.name} cakes
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:mt-10 lg:grid-cols-4 lg:gap-x-7">
              {more.map((c) => (
                <li key={c.id}>
                  <CakeCard cake={c} href={`/cakes/${type.slug}/${c.slug}`} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
