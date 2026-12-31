import { z } from "zod";

import { business } from "@/config/business";

const { min, max } = business.cupcakes;

/**
 * What a customer chooses on a cake page. The checkout server action should parse every cart line with
 * this again (and look up the prices itself), because the cart lives in the browser and can be edited.
 */
export const cakeLineSchema = z.object({
  cakeId: z.number().int().positive(),
  message: z
    .string()
    .trim()
    .max(business.cakeMessageMaxLength, `Keep the message to ${business.cakeMessageMaxLength} characters or fewer`),
  cupcakes: z
    .array(
      z.object({
        cupcakeTypeId: z.number().int().positive(),
        quantity: z.number().int().min(min, `Choose at least ${min} of each cupcake flavour`),
      }),
    )
    .refine((list) => list.reduce((sum, c) => sum + c.quantity, 0) <= max, `You can add up to ${max} cupcakes per cake`)
    .refine((list) => new Set(list.map((c) => c.cupcakeTypeId)).size === list.length, "Each flavour can only be listed once"),
});

export type CakeLineInput = z.input<typeof cakeLineSchema>;
