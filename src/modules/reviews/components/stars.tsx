import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Read-only star rating. The visible stars are hidden from screen readers; the label says the number. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          strokeWidth={1.8}
          className={cn("size-[18px]", n <= Math.round(rating) ? "fill-rose-dot text-rose-dot" : "fill-transparent text-line-strong")}
        />
      ))}
    </span>
  );
}
