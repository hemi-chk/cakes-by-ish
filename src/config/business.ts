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

  orders: {
    // Unconfirmed: how many days' notice a ready-made cake needs (open item "minimum notice").
    minNoticeDays: 3,
  },

  // Cake photos the admin uploads (public). HEIC isn't accepted here because browsers can't show it.
  cakePhotos: {
    max: 6,
    maxBytes: 10 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
  },

  paymentSlip: {
    maxBytes: 10 * 1024 * 1024, // 10 MB
    types: ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
  },

  customRequest: {
    // Unconfirmed: how many days' notice a custom cake needs (open item "minimum notice").
    minNoticeDays: 7,
    // Unconfirmed: how many cupcakes a custom cupcake design can be for.
    cupcakeCount: { min: 6, max: 200 },
    photos: {
      min: 1,
      max: 5,
      maxBytes: 10 * 1024 * 1024, // 10 MB each
      types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
    },
  },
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

/** Formats a YYYY-MM-DD date for people: "2027-02-13" → "Saturday 13 February 2027". */
export function formatDate(yyyyMmDd: string) {
  return new Intl.DateTimeFormat(business.locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC", // the string is already a London calendar date
  }).format(new Date(`${yyyyMmDd}T12:00:00Z`));
}

/** Formats an ISO date-time in London time: "2027-01-02T12:05:00Z" → "2 Jan 2027, 12:05". */
export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat(business.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: business.timeZone,
  }).format(new Date(iso));
}
