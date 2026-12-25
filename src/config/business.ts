// Business rules (CLAUDE.md "Business rules"). Change values here, not in components.
// Values marked "unconfirmed" still need the client's sign-off.

export const business = {
  currency: "GBP",
  locale: "en-GB",
  timeZone: "Europe/London",

  cupcakes: {
    // Unconfirmed: min 3 per type selected, max 50 total per order line.
    min: 3,
    max: 50,
  },

  // Unconfirmed: character limit for the message piped on a cake.
  cakeMessageMaxLength: 40,
} as const;

/** Formats a price stored in whole pence: 4500 → "£45", 4550 → "£45.50". */
export function formatPrice(pence: number) {
  const whole = pence % 100 === 0;
  return new Intl.NumberFormat(business.locale, {
    style: "currency",
    currency: business.currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(pence / 100);
}
