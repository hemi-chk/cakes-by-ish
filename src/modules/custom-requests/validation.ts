import { z } from "zod";

import { business } from "@/config/business";
import { londonDatePlus } from "@/lib/dates";
import { poundsToPence } from "@/modules/catalog/validation";

const { minNoticeDays, photos, cupcakeCount } = business.customRequest;

export const customRequestRules = {
  descriptionMin: 10,
  descriptionMax: 1000,
  shortMax: 80,
  themeMax: 120,
  allergyMax: 300,
} as const;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this to ${max} characters or fewer`)
    .transform((v) => v || null);

/**
 * The written part of a custom request (a cake or a batch of cupcakes). Photos are checked separately
 * (checkPhotos), because they arrive as files. The submitCustomRequest server action should parse with
 * both again.
 */
export const customRequestSchema = z
  .object({
    kind: z.enum(["cake", "cupcakes"], { error: "Choose a cake or cupcakes" }),
    description: z
      .string()
      .trim()
      .min(customRequestRules.descriptionMin, "Tell us a little about what you'd like")
      .max(customRequestRules.descriptionMax, `Keep this to ${customRequestRules.descriptionMax} characters or fewer`),
    size: z
      .string()
      .trim()
      .min(1, "Tell us the size, or how many you need")
      .max(customRequestRules.shortMax, `Keep this to ${customRequestRules.shortMax} characters or fewer`),
    flavour: optionalText(customRequestRules.shortMax),
    filling: optionalText(customRequestRules.shortMax),
    theme: optionalText(customRequestRules.themeMax),
    dateNeeded: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date you need it")
      .refine((d) => d >= londonDatePlus(minNoticeDays), `We need at least ${minNoticeDays} days' notice for custom orders`),
    allergyNotes: optionalText(customRequestRules.allergyMax),
    customerName: z.string().trim().min(2, "Enter your name").max(80, "Keep your name to 80 characters or fewer"),
    customerEmail: z.string().trim().toLowerCase().email("Enter a valid email, so we can send you the quote"),
    customerPhone: z
      .string()
      .trim()
      .refine((v) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15, "Enter a valid phone number"),
  })
  .superRefine((v, ctx) => {
    if (v.kind !== "cupcakes" || v.size === "") return;
    const n = Number(v.size);
    if (!Number.isInteger(n) || n < cupcakeCount.min || n > cupcakeCount.max) {
      ctx.addIssue({ code: "custom", path: ["size"], message: `Enter a number from ${cupcakeCount.min} to ${cupcakeCount.max}` });
    }
  });

export type CustomRequestInput = z.input<typeof customRequestSchema>;
export type CustomRequestData = z.output<typeof customRequestSchema>;

/** Checks the reference photos; returns an error message, or null if they're fine. */
export function checkPhotos(files: Pick<File, "type" | "size" | "name">[]): string | null {
  if (files.length < photos.min) return "Add at least one photo of the design you'd like";
  if (files.length > photos.max) return `You can add up to ${photos.max} photos`;
  for (const f of files) {
    // Some browsers on Windows leave the type empty for iPhone HEIC photos, so fall back to the extension.
    const type = f.type || (/\.(heic|heif)$/i.test(f.name) ? "image/heic" : "");
    if (!(photos.types as readonly string[]).includes(type)) return `${f.name} isn't a photo we can use. Try JPG, PNG, WebP or HEIC`;
    if (f.size > photos.maxBytes) return `${f.name} is too big. Each photo can be up to ${photos.maxBytes / 1024 / 1024} MB`;
  }
  return null;
}

export const quoteRules = { noteMax: 500, maxPrice: 200000 /* £2,000 */ } as const;

/**
 * The admin's quote for a custom request. The sendQuote server action must check role === "admin",
 * that the request is still pending or quoted, and parse with this again.
 */
export const quoteSchema = z.object({
  price: z
    .string()
    .trim()
    .min(1, "Enter a price")
    .transform(poundsToPence)
    .refine((p) => !Number.isNaN(p), "Enter a price like 95 or 95.50")
    .refine((p) => p > 0, "The price must be more than £0")
    .refine((p) => p <= quoteRules.maxPrice, "That price looks too high. Check it and try again"),
  note: z
    .string()
    .trim()
    .max(quoteRules.noteMax, `Keep the note to ${quoteRules.noteMax} characters or fewer`)
    .transform((v) => v || null),
});
