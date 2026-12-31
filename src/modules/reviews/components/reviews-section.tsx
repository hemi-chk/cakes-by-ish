import { Heart } from "lucide-react";

import { RevealGroup, RevealItem, RevealPhoto } from "@/components/motion/reveal";
import { business } from "@/config/business";
import { getApprovedReviews, getReviewSummary } from "@/lib/data/reviews";

import { LeaveReviewButton } from "./leave-review-button";
import { Stars } from "./stars";

const monthYear = new Intl.DateTimeFormat(business.locale, { month: "long", year: "numeric", timeZone: business.timeZone });

/**
 * Homepage reviews, between About and Order Now. Blush band so it alternates with the cream About
 * section. Approved reviews as cards (a swipeable row on mobile, a grid from lg), the average rating,
 * and the one primary action: Leave a review.
 */
export async function ReviewsSection() {
  const [reviews, summary] = await Promise.all([getApprovedReviews(6), getReviewSummary()]);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-blush py-14 lg:py-20">
      <RevealGroup className="mx-auto flex max-w-[640px] flex-col items-center px-5 text-center">
        <RevealItem>
          <p className="type-eyebrow text-rose-text">Kind words</p>
        </RevealItem>
        <RevealItem>
          <h2 id="reviews-title" className="type-display-lg mt-4">
            What Our Customers Say
          </h2>
        </RevealItem>
        <RevealItem className="mt-4">
          {summary ? (
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-cocoa-body">
              <Stars rating={summary.average} />
              <span className="type-body-lg">
                <strong className="font-bold text-cocoa">{summary.average.toFixed(1)}</strong> out of 5 from{" "}
                {summary.count === 1 ? "1 review" : `${summary.count} reviews`}
              </span>
            </p>
          ) : (
            <p className="type-body-lg text-cocoa-body">No reviews yet. Had a cake from us? Be the first to share it.</p>
          )}
        </RevealItem>
      </RevealGroup>

      {reviews.length > 0 && (
        <ul className="mx-auto mt-10 flex max-w-[1240px] snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-10 lg:mt-12 lg:grid lg:grid-cols-3 lg:gap-7 lg:overflow-visible lg:px-[min(5.5vw,80px)] lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {reviews.map((review, i) => (
            <li key={review.id} className="w-[82%] shrink-0 snap-center sm:w-[46%] lg:w-auto">
              <RevealPhoto amount={0.2} delay={(i % 3) * 0.08} className="h-full">
                <figure className="flex h-full flex-col rounded-[10px] bg-cream p-6 shadow-[0_8px_24px_rgba(110,53,64,0.10)] lg:p-7">
                  <Stars rating={review.rating} />
                  <blockquote className="type-body mt-4 flex-1 text-cocoa-body">
                    <p>&ldquo;{review.text}&rdquo;</p>
                  </blockquote>
                  <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="type-caption-serif text-cocoa">{review.customerName}</span>
                    <time dateTime={review.createdAt} className="type-fine shrink-0 text-cocoa-soft">
                      {monthYear.format(new Date(review.createdAt))}
                    </time>
                  </figcaption>
                </figure>
              </RevealPhoto>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-col items-center gap-3 px-5 lg:mt-12">
        <LeaveReviewButton />
        <p className="type-fine flex items-center gap-1.5 text-cocoa-soft">
          <Heart aria-hidden="true" className="size-3.5 fill-current" strokeWidth={1.8} />
          Every review is read by Ishani before it goes live
        </p>
      </div>
    </section>
  );
}
