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
  kind: "cake" | "cupcakes";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  size: string; // cake: size or servings; cupcakes: how many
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

// orders, order_items, order_item_cupcakes, payment_slips tables. Customers reach theirs through
// /order/<accessToken>. Names and photos on items come from joining cakes / cupcake_types.
export type OrderStatus = "pending_payment" | "slip_uploaded" | "confirmed" | "in_progress" | "ready" | "completed" | "cancelled";

export type OrderItemCupcake = {
  id: number;
  orderItemId: number;
  cupcakeTypeId: number;
  quantity: number;
  unitPrice: number; // pence, at time of order
  name: string; // joined from cupcake_types
};

export type OrderItem = {
  id: number;
  orderId: number;
  cakeId: number | null; // null for a custom cake
  quantity: number;
  unitPrice: number; // pence, at time of order
  cakeMessage: string | null;
  name: string; // joined from cakes, or "Custom cake" when cakeId is null
  imageKey: string | null; // joined from cakes
  cupcakes: OrderItemCupcake[];
};

export type Order = {
  id: number;
  accessToken: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customRequestId: number | null;
  total: number; // pence
  depositAmount: number; // pence
  status: OrderStatus;
  dateNeeded: string; // YYYY-MM-DD
  fulfilment: "collection" | "delivery";
  address: string | null;
  notes: string | null;
  createdAt: string; // ISO date-time
  items: OrderItem[];
  slipUploadedAt: string | null; // latest payment_slips.uploaded_at
};

// payment_slips table. Private files in R2, shown to the admin through a route that checks the role.
export type PaymentSlip = {
  id: number;
  orderId: number;
  r2Key: string;
  contentType: string; // application/pdf or image/*
  uploadedAt: string; // ISO date-time
};

// settings table (key/value). Edited by the admin.
export type Settings = {
  whatsappNumber: string;
  bankDetails: { accountName: string; sortCode: string; accountNumber: string; bank: string };
  depositPercent: number;
};
