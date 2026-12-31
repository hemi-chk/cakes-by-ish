import { whatsappUrl } from "@/config/site";

/** Short reference customers and Ishani can quote to each other, e.g. CR-0042. */
export function customRequestReference(id: number) {
  return `CR-${String(id).padStart(4, "0")}`;
}

/** WhatsApp chat with Ishani, pre-filled with the request's reference. */
export function customRequestWhatsappUrl(id: number) {
  return whatsappUrl(`Hi Ishani! It's about my custom cake request ${customRequestReference(id)}.`);
}

/** Admin words for each custom request status. */
export const customRequestStatusLabel: Record<import("@/lib/data/types").CustomRequestStatus, string> = {
  pending: "To quote",
  quoted: "Quote sent",
  accepted: "Accepted",
  declined: "Declined",
  cancelled: "Cancelled",
};
