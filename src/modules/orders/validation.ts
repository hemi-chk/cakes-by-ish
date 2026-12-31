import { z } from "zod";

import { business } from "@/config/business";
import { londonDatePlus } from "@/lib/dates";
import { cartLineSchema } from "@/modules/cart/validation";

const { minNoticeDays } = business.orders;

export const checkoutRules = { addressMax: 300, notesMax: 500 } as const;

/** Same loose check as custom requests: UK or international, 10–15 digits. */
const phone = z
  .string()
  .trim()
  .refine((v) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15, "Enter a valid phone number");

/** The guest checkout form (CLAUDE.md "Guest ordering"). Address is only needed for delivery. */
export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, "Enter your name").max(80, "Keep your name to 80 characters or fewer"),
    customerPhone: phone,
    customerEmail: z.string().trim().toLowerCase().email("Enter a valid email, so we can send you your order link"),
    fulfilment: z.enum(["collection", "delivery"], { error: "Choose collection or delivery" }),
    address: z.string().trim().max(checkoutRules.addressMax, `Keep the address to ${checkoutRules.addressMax} characters or fewer`),
    dateNeeded: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date you need your order")
      .refine((d) => d >= londonDatePlus(minNoticeDays), `We need at least ${minNoticeDays} days' notice`),
    notes: z
      .string()
      .trim()
      .max(checkoutRules.notesMax, `Keep notes to ${checkoutRules.notesMax} characters or fewer`)
      .transform((v) => v || null),
  })
  .superRefine((v, ctx) => {
    if (v.fulfilment === "delivery" && v.address.length < 8) {
      ctx.addIssue({ code: "custom", path: ["address"], message: "Enter the delivery address, including the postcode" });
    }
  })
  .transform((v) => ({ ...v, address: v.fulfilment === "delivery" ? v.address : null }));

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

/**
 * Everything the placeOrder server action receives: the form plus the cart lines. The action must look
 * up every cake and cupcake price itself (never trust the browser's), store them as unit_price, and
 * work out the total and deposit on the server.
 */
export const placeOrderSchema = z.object({
  checkout: checkoutSchema,
  items: z.array(cartLineSchema).min(1, "Your cart is empty").max(20, "That's a lot of cakes! Please message us for big orders"),
});

/** Checks a payment slip file; returns an error message, or null if it's fine. */
export function checkSlip(file: Pick<File, "type" | "size" | "name"> | null): string | null {
  const { types, maxBytes } = business.paymentSlip;
  if (!file) return "Choose your payment slip or a screenshot of the transfer";
  // Some browsers on Windows leave the type empty for iPhone HEIC photos, so fall back to the extension.
  const type = file.type || (/\.(heic|heif)$/i.test(file.name) ? "image/heic" : "");
  if (!(types as readonly string[]).includes(type)) return "Upload a PDF or a photo (JPG, PNG, WebP or HEIC)";
  if (file.size > maxBytes) return `That file is too big. It can be up to ${maxBytes / 1024 / 1024} MB`;
  return null;
}
