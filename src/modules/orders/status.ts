import type { BadgeTone } from "@/components/admin/status-badge";
import type { CustomRequestStatus, OrderStatus } from "@/lib/data/types";

export type StatusAction = {
  to: OrderStatus;
  label: string;
  /** Shown under the button so it's clear what will happen. */
  hint: string;
  tone: "primary" | "secondary" | "danger";
};

/**
 * What the admin can do from each status (CLAUDE.md "Order statuses"). The updateOrderStatus server
 * action should refuse any change that isn't listed here.
 */
export const statusActions: Record<OrderStatus, StatusAction[]> = {
  pending_payment: [
    { to: "confirmed", label: "Mark deposit as paid", hint: "If they paid another way, e.g. on WhatsApp", tone: "secondary" },
    { to: "cancelled", label: "Cancel order", hint: "The customer is emailed", tone: "danger" },
  ],
  slip_uploaded: [
    { to: "confirmed", label: "Payment received, confirm", hint: "The customer is emailed that their date is booked", tone: "primary" },
    { to: "pending_payment", label: "Slip doesn't match", hint: "Asks the customer to upload it again", tone: "secondary" },
    { to: "cancelled", label: "Cancel order", hint: "The customer is emailed", tone: "danger" },
  ],
  confirmed: [
    { to: "in_progress", label: "Start baking", hint: "Shows “Being baked” to the customer", tone: "primary" },
    { to: "cancelled", label: "Cancel order", hint: "The customer is emailed", tone: "danger" },
  ],
  in_progress: [{ to: "ready", label: "Mark as ready", hint: "The customer is emailed that it's ready", tone: "primary" }],
  ready: [{ to: "completed", label: "Mark as completed", hint: "Collected or delivered", tone: "primary" }],
  completed: [],
  cancelled: [],
};

export function canChangeStatus(from: OrderStatus, to: OrderStatus) {
  return statusActions[from].some((a) => a.to === to);
}

/** Admin filter groups for the Orders list. */
export const orderFilters: { id: string; label: string; statuses: OrderStatus[] }[] = [
  { id: "action", label: "Needs action", statuses: ["slip_uploaded"] },
  { id: "deposit", label: "Waiting for deposit", statuses: ["pending_payment"] },
  { id: "upcoming", label: "Upcoming", statuses: ["confirmed", "in_progress", "ready"] },
  { id: "done", label: "Completed", statuses: ["completed"] },
  { id: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
  { id: "all", label: "All", statuses: ["pending_payment", "slip_uploaded", "confirmed", "in_progress", "ready", "completed", "cancelled"] },
];

export const orderStatusTone: Record<OrderStatus, BadgeTone> = {
  pending_payment: "waiting",
  slip_uploaded: "attention",
  confirmed: "active",
  in_progress: "active",
  ready: "active",
  completed: "done",
  cancelled: "muted",
};

export const customRequestStatusTone: Record<CustomRequestStatus, BadgeTone> = {
  pending: "attention",
  quoted: "waiting",
  accepted: "done",
  declined: "muted",
  cancelled: "muted",
};

/** Admin filter groups for the Custom requests tab. */
export const customRequestFilters: { id: string; label: string; statuses: CustomRequestStatus[] }[] = [
  { id: "quote", label: "To quote", statuses: ["pending"] },
  { id: "quoted", label: "Quote sent", statuses: ["quoted"] },
  { id: "accepted", label: "Accepted", statuses: ["accepted"] },
  { id: "closed", label: "Declined", statuses: ["declined", "cancelled"] },
  { id: "all", label: "All", statuses: ["pending", "quoted", "accepted", "declined", "cancelled"] },
];

/** Admin words for each order status (the customer sees orderStatusLabel). */
export const adminOrderStatusLabel: Record<OrderStatus, string> = {
  pending_payment: "Waiting for deposit",
  slip_uploaded: "Slip to check",
  confirmed: "Confirmed",
  in_progress: "Baking",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};
