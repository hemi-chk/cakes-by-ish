// Types mirroring the D1 tables in CLAUDE.md "Data model". Mock data and, later, Drizzle queries
// both return these shapes, so pages don't change when the backend lands.

export type Announcement = {
  id: number;
  message: string;
  link: string | null;
  startsAt: string; // ISO date, Europe/London
  endsAt: string; // ISO date, Europe/London
  active: boolean;
};

// Catalog (CLAUDE.md "Data model": cake_types, cakes). Two columns beyond the spec, needed by the
// pages: `slug` (for URLs like /cakes/birthday) and `image_alt` (photo description for screen readers).
// Prices are whole pence (4500 = £45) so money never goes through floating point.

export type CakeType = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imageKey: string | null;
  displayOrder: number;
};

export type Cake = {
  id: number;
  cakeTypeId: number;
  slug: string;
  name: string;
  description: string | null;
  price: number; // pence
  imageKeys: string[]; // first one is the main photo
  imageAlt: string | null;
  available: boolean;
  featured: boolean;
};

// cupcake_types table. Sold as matching cupcakes with a cake, or on their own.
export type CupcakeType = {
  id: number;
  name: string;
  description: string | null;
  price: number; // pence, per cupcake
  imageKey: string | null;
  available: boolean;
};

// reviews table. Customers submit reviews from the homepage; they stay hidden until the admin approves.
export type Review = {
  id: number;
  customerName: string;
  rating: number; // 1–5
  text: string;
  approved: boolean;
  createdAt: string; // ISO date-time
};

// custom_requests table (+ custom_request_images). Customers reach theirs through /custom/<accessToken>.
export type CustomRequestStatus = "pending" | "quoted" | "accepted" | "declined" | "cancelled";

export type CustomRequest = {
  id: number;
  accessToken: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  size: string;
  flavour: string | null;
  filling: string | null;
  theme: string | null;
  dateNeeded: string; // YYYY-MM-DD
  allergyNotes: string | null;
  status: CustomRequestStatus;
  quotedPrice: number | null; // pence
  adminNote: string | null;
  quotedAt: string | null; // ISO date-time
  createdAt: string; // ISO date-time
  imageKeys: string[]; // from custom_request_images (private R2 keys later)
};
