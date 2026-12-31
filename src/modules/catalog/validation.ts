import { z } from "zod";

import { business } from "@/config/business";

export const cakeRules = { nameMax: 60, descriptionMax: 300, altMax: 200, maxPrice: 100000 /* £1,000 */ } as const;

/** "Rose Ombré & Gold!" → "rose-ombre-gold". Used for the cake's web address. */
export function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // accents
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** "45" / "45.5" / "£45.50" → 4550 pence, or NaN if it isn't a price. */
export function poundsToPence(input: string) {
  const cleaned = input.replace(/[£,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return Number.NaN;
  return Math.round(Number(cleaned) * 100);
}

/** 4550 → "45.50", 4500 → "45": how a stored price is shown in the price box. */
export function penceToPounds(pence: number) {
  return pence % 100 === 0 ? String(pence / 100) : (pence / 100).toFixed(2);
}

/**
 * The admin cake form. Photos are checked separately (checkCakePhotos). The saveCake server action must
 * check role === "admin" and parse with this again.
 */
export const cakeSchema = z.object({
  name: z.string().trim().min(2, "Give the cake a name").max(cakeRules.nameMax, `Keep the name to ${cakeRules.nameMax} characters or fewer`),
  cakeTypeId: z
    .string()
    .regex(/^\d+$/, "Choose a cake type")
    .transform(Number),
  price: z
    .string()
    .trim()
    .min(1, "Enter a price")
    .transform(poundsToPence)
    .refine((p) => !Number.isNaN(p), "Enter a price like 45 or 45.50")
    .refine((p) => p > 0, "The price must be more than £0")
    .refine((p) => p <= cakeRules.maxPrice, "That price looks too high. Check it and try again"),
  description: z
    .string()
    .trim()
    .max(cakeRules.descriptionMax, `Keep the description to ${cakeRules.descriptionMax} characters or fewer`)
    .transform((v) => v || null),
  imageAlt: z
    .string()
    .trim()
    .max(cakeRules.altMax, `Keep this to ${cakeRules.altMax} characters or fewer`)
    .transform((v) => v || null),
  available: z.boolean(),
  featured: z.boolean(),
});

export type CakeFormInput = z.input<typeof cakeSchema>;

/** Checks the cake's photos (kept + new); returns an error message or null. */
export function checkCakePhotos(photos: { file?: File | null }[]): string | null {
  const { max, maxBytes, types } = business.cakePhotos;
  if (photos.length === 0) return "Add at least one photo of the cake";
  if (photos.length > max) return `You can add up to ${max} photos`;
  for (const { file } of photos) {
    if (!file) continue;
    if (!(types as readonly string[]).includes(file.type)) return `${file.name} isn't a photo we can use. Try JPG, PNG or WebP`;
    if (file.size > maxBytes) return `${file.name} is too big. Each photo can be up to ${maxBytes / 1024 / 1024} MB`;
  }
  return null;
}
