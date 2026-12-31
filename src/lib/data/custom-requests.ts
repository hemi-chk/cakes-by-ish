import type { CustomRequest } from "./types";

// Mock custom requests until D1 lands: one per status, so every state of /custom/<token> can be seen at
// /custom/demo-pending, /custom/demo-quoted, /custom/demo-accepted and /custom/demo-declined, plus a
// quoted cupcake request at /custom/demo-cupcakes.
// Shown on the live site too, so the client can try the whole flow before the backend lands. All
// clearly "Sample Customer" and nothing is saved. TODO(backend): delete with the mock data. Real tokens
// are long and random (CLAUDE.md "Security & privacy").

const base = {
  kind: "cake",
  customerName: "Sample Customer",
  customerEmail: "sample@example.com",
  customerPhone: "07700 900123",
  description:
    "Two-tier birthday cake like the photo, in peach and white with gold butterflies. Please put \"Amara 7\" on the top tier.",
  size: "2 tiers, about 30 people",
  flavour: "Vanilla",
  filling: "Strawberry jam and buttercream",
  theme: "Peach, white and gold butterflies",
  dateNeeded: "2027-02-13",
  allergyNotes: "One guest has a nut allergy",
  createdAt: "2027-01-02T10:15:00Z",
  imageKeys: ["/images/cake-butterfly.jpg", "/images/cake-crown-butterfly.jpg"],
} satisfies Partial<CustomRequest>;

const mockRequests: CustomRequest[] = [
  { ...base, id: 41, accessToken: "demo-pending", status: "pending", quotedPrice: null, adminNote: null, quotedAt: null },
  {
    ...base,
    id: 42,
    accessToken: "demo-quoted",
    status: "quoted",
    quotedPrice: 9500,
    adminNote: "Lovely design! The price includes the gold butterflies and the name on the top tier. Nut-free kitchen prep is no problem.",
    quotedAt: "2027-01-02T18:40:00Z",
  },
  { ...base, id: 43, accessToken: "demo-accepted", status: "accepted", quotedPrice: 9500, adminNote: null, quotedAt: "2027-01-02T18:40:00Z" },
  { ...base, id: 44, accessToken: "demo-declined", status: "declined", quotedPrice: 9500, adminNote: null, quotedAt: "2027-01-02T18:40:00Z" },
  {
    ...base,
    id: 45,
    accessToken: "demo-cupcakes",
    kind: "cupcakes",
    description: "Butterfly cupcakes to match the photo: peach and white swirls with gold butterflies on top.",
    size: "24",
    flavour: "Half vanilla, half chocolate",
    filling: null,
    theme: "Peach, white and gold",
    allergyNotes: null,
    imageKeys: ["/images/cupcakes-trio.jpg"],
    status: "quoted",
    quotedPrice: 7200,
    adminNote: "24 cupcakes with handmade gold butterflies. Happy to do a few with the number 7 if you'd like!",
    quotedAt: "2027-01-02T18:40:00Z",
  },
];

/** The request behind a private link, or null. Never look requests up by id on public pages. */
export async function getCustomRequestByToken(token: string): Promise<CustomRequest | null> {
  return mockRequests.find((r) => r.accessToken === token) ?? null;
}

/** Private link token of the order created when the customer accepted this request, or null. */
export async function getOrderTokenForCustomRequest(customRequestId: number): Promise<string | null> {
  const request = mockRequests.find((r) => r.id === customRequestId);
  return request?.status === "accepted" ? "demo-order" : null;
}

/** Every custom request, newest first. TODO(backend): admin only. */
export async function getCustomRequestsForAdmin(): Promise<CustomRequest[]> {
  return [...mockRequests].sort((a, b) => b.id - a.id);
}

/** One custom request by id, or null. TODO(backend): admin only. */
export async function getCustomRequestByIdForAdmin(id: number): Promise<CustomRequest | null> {
  return mockRequests.find((r) => r.id === id) ?? null;
}

/** The order created from an accepted request, as { id } for linking, or null. TODO(backend): admin only. */
export async function getOrderIdForCustomRequest(customRequestId: number): Promise<number | null> {
  return customRequestId === 43 ? 62 : null;
}
