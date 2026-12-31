import type { Order } from "./types";

// Mock orders until D1 lands, one per stage so /order/<token> can be seen at /order/demo-order (just
// placed), /order/demo-slip (slip uploaded), /order/demo-baking and /order/demo-cancelled.
// Development only. Real tokens are long and random (CLAUDE.md "Security & privacy").

const base = {
  customerName: "Sample Customer",
  customerEmail: "sample@example.com",
  customerPhone: "07700 900123",
  customRequestId: null,
  total: 6000,
  depositAmount: 3000,
  dateNeeded: "2027-01-16",
  fulfilment: "collection",
  address: null,
  notes: "Collecting around 2pm if that's OK",
  createdAt: "2027-01-02T11:20:00Z",
  slipUploadedAt: null,
  items: [
    {
      id: 1,
      orderId: 57,
      cakeId: 2,
      quantity: 1,
      unitPrice: 5000,
      cakeMessage: "Happy 7th Birthday Mia",
      name: "Pink Drip",
      imageKey: "/images/cake-pink-drip.jpg",
      cupcakes: [{ id: 1, orderItemId: 1, cupcakeTypeId: 1, quantity: 4, unitPrice: 250, name: "Vanilla" }],
    },
  ],
} satisfies Omit<Order, "id" | "accessToken" | "status">;

const mockOrders: Order[] = [
  { ...base, id: 57, accessToken: "demo-order", status: "pending_payment" },
  { ...base, id: 58, accessToken: "demo-slip", status: "slip_uploaded", slipUploadedAt: "2027-01-02T12:05:00Z" },
  { ...base, id: 59, accessToken: "demo-baking", status: "in_progress", slipUploadedAt: "2027-01-02T12:05:00Z", fulfilment: "delivery", address: "1 Sample Street\nBletchley\nMK1 1AA" },
  { ...base, id: 60, accessToken: "demo-cancelled", status: "cancelled" },
];

/** The order behind a private link, or null. Never look orders up by id on public pages. */
export async function getOrderByToken(token: string): Promise<Order | null> {
  if (process.env.NODE_ENV === "production") return null;
  return mockOrders.find((o) => o.accessToken === token) ?? null;
}

/** Every order, newest first. TODO(backend): admin only. */
export async function getOrdersForAdmin(): Promise<Order[]> {
  if (process.env.NODE_ENV === "production") return [];
  return [...mockOrders].sort((a, b) => b.id - a.id);
}
