import Link from "next/link";

import { cn } from "@/lib/utils";
import type { CakeType } from "@/lib/data/types";

/**
 * Cake type filter: "All" plus one pill per type. Plain links, so each type has its own URL
 * (/cakes/birthday) that the homepage sections can point at. Scrolls sideways on small screens.
 */
export function CakeTypeNav({ types, activeSlug }: { types: CakeType[]; activeSlug: string | null }) {
  const items = [{ slug: null, name: "All cakes", href: "/cakes" }, ...types.map((t) => ({ slug: t.slug, name: t.name, href: `/cakes/${t.slug}` }))];

  return (
    <nav aria-label="Cake types" className="-mx-5 sm:-mx-10 lg:mx-0">
      <ul className="flex gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:px-10 lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const active = item.slug === activeSlug;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-full border-[1.5px] px-5 text-[15px] font-medium whitespace-nowrap transition-colors duration-150",
                  active
                    ? "border-rose bg-rose text-white"
                    : "border-line-strong bg-white/60 text-cocoa hover:bg-blush-mist",
                )}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
