import { z } from "zod";

// Leave-a-review form. Shared by the browser form and (later) the submitReview server action, which
// must parse the input with this same schema before saving.

export const reviewRules = { textMin: 10, textMax: 600, nameMax: 60 };

export const reviewSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your name").max(reviewRules.nameMax, "Name is too long"),
  // Radio buttons give strings; the server gets a whole number 1–5
  rating: z
    .string()
    .regex(/^[1-5]$/, "Choose a star rating")
    .transform(Number),
  text: z
    .string()
    .trim()
    .min(reviewRules.textMin, `Tell us a little more (at least ${reviewRules.textMin} characters)`)
    .max(reviewRules.textMax, `Keep it under ${reviewRules.textMax} characters`),
});

export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewData = z.output<typeof reviewSchema>;
