import type { Order, PaymentSlip } from "./types";

// Mock orders until D1 lands, one per stage so /order/<token> can be seen at /order/demo-order (just
// placed), /order/demo-slip (slip uploaded), /order/demo-baking and /order/demo-cancelled.
// Shown on the live site too, so the client can try the whole flow before the backend lands. All
// clearly "Sample Customer" and nothing is saved. TODO(backend): delete with the mock data. Real tokens
// are long and random (CLAUDE.md "Security & privacy").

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
  // More variety for the admin Orders list.
  {
    ...base,
    id: 61,
    accessToken: "demo-61",
    status: "slip_uploaded",
    customerName: "Sample Customer B",
    customerPhone: "07700 900456",
    total: 7000,
    depositAmount: 3500,
    dateNeeded: "2027-01-23",
    notes: null,
    slipUploadedAt: "2027-01-03T09:40:00Z",
    createdAt: "2027-01-03T09:30:00Z",
    items: [{ id: 2, orderId: 61, cakeId: 10, quantity: 1, unitPrice: 7000, cakeMessage: "Happy 25th Anniversary", name: "Silver Cascade", imageKey: "/images/cake-anniversary.jpg", cupcakes: [] }],
  },
  {
    ...base,
    id: 62,
    accessToken: "demo-62",
    status: "confirmed",
    customerName: "Sample Customer C",
    customRequestId: 43,
    total: 9500,
    depositAmount: 4750,
    dateNeeded: "2027-02-13",
    fulfilment: "delivery",
    address: "2 Sample Road\nMilton Keynes\nMK2 2BB",
    notes: "One guest has a nut allergy",
    slipUploadedAt: "2027-01-03T15:00:00Z",
    createdAt: "2027-01-03T14:00:00Z",
    items: [{ id: 3, orderId: 62, cakeId: null, quantity: 1, unitPrice: 9500, cakeMessage: null, name: "Custom cake (CR-0043)", imageKey: "/images/cake-butterfly.jpg", cupcakes: [] }],
  },
  {
    ...base,
    id: 63,
    accessToken: "demo-63",
    status: "ready",
    customerName: "Sample Customer D",
    total: 3750,
    depositAmount: 1875,
    dateNeeded: "2027-01-09",
    notes: null,
    slipUploadedAt: "2027-01-01T10:00:00Z",
    createdAt: "2027-01-01T09:00:00Z",
    items: [
      {
        id: 4,
        orderId: 63,
        cakeId: null,
        quantity: 1,
        unitPrice: 0,
        cakeMessage: null,
        name: "Cupcake box",
        imageKey: "/images/cupcakes-trio.jpg",
        cupcakes: [
          { id: 2, orderItemId: 4, cupcakeTypeId: 3, quantity: 6, unitPrice: 300, name: "Red Velvet" },
          { id: 3, orderItemId: 4, cupcakeTypeId: 4, quantity: 7, unitPrice: 275, name: "Lemon" },
        ],
      },
    ],
  },
  { ...base, id: 64, accessToken: "demo-64", status: "completed", customerName: "Sample Customer E", dateNeeded: "2026-12-24", slipUploadedAt: "2026-12-18T10:00:00Z", createdAt: "2026-12-18T09:00:00Z" },
];

const mockSlips: PaymentSlip[] = [58, 59, 61, 62, 63, 64].map((orderId, i) => ({
  id: i + 1,
  orderId,
  r2Key: "/mock/sample-slip.svg", // TODO(backend): a private R2 key, served through an admin-only route
  contentType: "image/svg+xml",
  uploadedAt: mockOrders.find((o) => o.id === orderId)?.slipUploadedAt ?? "2027-01-02T12:05:00Z",
}));

/** The order behind a private link, or null. Never look orders up by id on public pages. */
export async function getOrderByToken(token: string): Promise<Order | null> {
  return mockOrders.find((o) => o.accessToken === token) ?? null;
}

/** Every order, newest first. TODO(backend): admin only. */
export async function getOrdersForAdmin(): Promise<Order[]> {
  return [...mockOrders].sort((a, b) => b.id - a.id);
}

/** One order with its payment slips (newest first), or null. TODO(backend): admin only. */
export async function getOrderByIdForAdmin(id: number): Promise<(Order & { slips: PaymentSlip[] }) | null> {
  const order = mockOrders.find((o) => o.id === id);
  if (!order) return null;
  return { ...order, slips: mockSlips.filter((s) => s.orderId === id).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)) };
}
