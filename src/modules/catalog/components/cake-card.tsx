import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/config/business";
import type { Cake } from "@/lib/data/types";

/**
 * One cake in the catalog grid: framed 4:5 photo (§4.5), name and price. The whole card links to the
 * cake's page, where the customer adds the message and cupcakes and puts it in the cart.
 */
export function CakeCard({ cake, href, priority = false }: { cake: Cake; href: string; priority?: boolean }) {
  const photo = cake.imageKeys[0];

  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-xl focus-visible:outline-offset-4 lg:gap-4"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-[6px] border-white-choc bg-blush-mist shadow-photo">
        {photo && (
          <Image
            src={photo}
            alt={cake.imageAlt ?? cake.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 280px, (min-width: 1024px) 30vw, 46vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        )}
        {cake.featured && (
          <span className="absolute top-3 left-3 rounded-full bg-white-choc/95 px-2.5 py-1 text-[12px] font-medium text-rose-text">
            Popular
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 px-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h3 className="type-caption-serif text-cocoa group-hover:text-rose-text">{cake.name}</h3>
        <p className="type-small font-bold text-rose-text">{formatPrice(cake.price)}</p>
      </div>
    </Link>
  );
}
