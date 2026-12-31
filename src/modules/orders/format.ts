import { whatsappUrl } from "@/config/site";
import type { OrderStatus } from "@/lib/data/types";

/** Short reference for an order, also used as the bank transfer reference, e.g. CBI-0057. */
export function orderReference(id: number) {
  return `CBI-${String(id).padStart(4, "0")}`;
}

export function orderWhatsappUrl(id: number) {
  return whatsappUrl(`Hi Ishani! It's about my order ${orderReference(id)}.`);
}

/** Customer-facing words for each status. */
export const orderStatusLabel: Record<OrderStatus, string> = {
  pending_payment: "Waiting for deposit",
  slip_uploaded: "Checking your payment",
  confirmed: "Confirmed",
  in_progress: "Being baked",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};
