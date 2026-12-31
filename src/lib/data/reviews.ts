import type { Review } from "./types";

// Mock reviews until D1 lands. These are DUMMY reviews for building the layout, not real customer
// feedback, so they are only returned in development: a production build shows the empty state
// ("Be the first to leave a review") until real, approved reviews come from the database.
const mockReviews: Review[] = [
  { id: 1, customerName: "Sample Customer A", rating: 5, text: "The cake looked exactly like the picture and tasted even better. Everyone at the party asked where it was from!", approved: true, createdAt: "2026-11-28T14:00:00Z" },
  { id: 2, customerName: "Sample Customer B", rating: 5, text: "Ordered an anniversary cake with matching cupcakes. Beautifully decorated, really moist sponge and so easy to order.", approved: true, createdAt: "2026-11-15T10:30:00Z" },
  { id: 3, customerName: "Sample Customer C", rating: 4, text: "Lovely birthday cake for my daughter. She loved the butterflies. Collection was quick and friendly.", approved: true, createdAt: "2026-10-30T16:45:00Z" },
  { id: 4, customerName: "Sample Customer D", rating: 5, text: "Sent a photo of a cake I liked and got a price the same day. The finished cake was perfect.", approved: true, createdAt: "2026-10-12T09:15:00Z" },
  { id: 5, customerName: "Sample Customer E", rating: 5, text: "Best chocolate cake I've had in Milton Keynes. Will definitely be ordering again for Christmas.", approved: true, createdAt: "2026-09-21T12:00:00Z" },
  { id: 6, customerName: "Sample Customer F", rating: 5, text: "The gift box was such a sweet surprise for my mum. Thank you for making her day!", approved: true, createdAt: "2026-09-02T18:20:00Z" },
  { id: 7, customerName: "Sample Customer G", rating: 5, text: "Waiting for approval: the cupcakes were gone in ten minutes at the school bake sale!", approved: false, createdAt: "2027-01-02T08:10:00Z" },
];

function source(): Review[] {
  return process.env.NODE_ENV === "production" ? [] : mockReviews;
}

/** Approved reviews, newest first. */
export async function getApprovedReviews(limit = 6): Promise<Review[]> {
  return source()
    .filter((r) => r.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/** Average rating (1 decimal) and count over all approved reviews, or null when there are none. */
export async function getReviewSummary(): Promise<{ average: number; count: number } | null> {
  const approved = source().filter((r) => r.approved);
  if (approved.length === 0) return null;
  const average = approved.reduce((sum, r) => sum + r.rating, 0) / approved.length;
  return { average: Math.round(average * 10) / 10, count: approved.length };
}

/** Every review, approved or not, newest first. TODO(backend): admin only. */
export async function getAllReviewsForAdmin(): Promise<Review[]> {
  return [...source()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
