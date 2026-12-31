"use client";

import { Loader2, Send } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Field, FormError, TextareaField } from "@/components/ui/field";
import { formatDateTime, formatPrice } from "@/config/business";
import type { CustomRequest, CustomRequestStatus } from "@/lib/data/types";
import { useZodForm } from "@/lib/use-zod-form";
import { penceToPounds } from "@/modules/catalog/validation";
import { customRequestStatusTone } from "@/modules/orders/status";

import { customRequestStatusLabel } from "../format";
import { quoteRules, quoteSchema } from "../validation";

type Props = {
  request: Pick<CustomRequest, "status" | "quotedPrice" | "adminNote" | "quotedAt" | "customerEmail">;
  orderId: number | null;
};

/** Admin: send (or change) the price for a custom request. The customer is emailed their link. */
export function QuoteForm({ request, orderId }: Props) {
  const [status, setStatus] = useState<CustomRequestStatus>(request.status);
  const [sentAt, setSentAt] = useState(request.quotedAt);
  const [sentPrice, setSentPrice] = useState(request.quotedPrice);
  const form = useZodForm(quoteSchema, {
    price: request.quotedPrice !== null ? penceToPounds(request.quotedPrice) : "",
    note: request.adminNote ?? "",
  });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string | null>(null);

  const canQuote = status === "pending" || status === "quoted";
  const note = form.field("note");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = form.validate();
    if (!data) return;
    setSending(true);
    setError(undefined);
    try {
      // TODO(backend): sendQuote(requestId, { price, note }) server action. Check role === "admin" and
      // status pending/quoted, save quoted_price, admin_note, quoted_at, status "quoted", and email the
      // customer their /custom/<token> link.
      await new Promise((resolve) => setTimeout(resolve, 700));
      setStatus("quoted");
      setSentAt(new Date().toISOString());
      setSentPrice(data.price);
      setDone(`Quote of ${formatPrice(data.price)} sent to ${request.customerEmail}`);
    } catch {
      setError("We couldn't send the quote. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="quote-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="quote-title" className="type-title text-cocoa">
          Quote
        </h2>
        <StatusBadge tone={customRequestStatusTone[status]} className="text-[13px]">
          {customRequestStatusLabel[status]}
        </StatusBadge>
      </div>

      {sentAt && sentPrice !== null && (
        <p className="type-small mt-1 text-cocoa-soft">
          {formatPrice(sentPrice)} sent {formatDateTime(sentAt)}
        </p>
      )}
      <p role="status" className="type-small mt-1 min-h-5 text-success">
        {done}
      </p>

      {canQuote ? (
        <form noValidate onSubmit={onSubmit} className="mt-2 flex flex-col gap-5">
          <FormError>{error}</FormError>
          <Field label="Price (£)" inputMode="decimal" placeholder="95 or 95.50" autoComplete="off" {...form.field("price")} />
          <TextareaField
            label="Note to the customer (optional)"
            placeholder="e.g. The price includes the gold butterflies and the name on the top tier."
            maxLength={quoteRules.noteMax}
            helper={`${note.value.length} / ${quoteRules.noteMax}`}
            className="[&_textarea]:min-h-[96px]"
            {...note}
          />
          <Button type="submit" className="w-full" disabled={sending}>
            {sending ? (
              <Loader2 aria-label="Sending" className="animate-spin" />
            ) : (
              <>
                <Send /> {status === "quoted" ? "Update quote" : "Send quote"}
              </>
            )}
          </Button>
          <p className="type-small -mt-2 text-center text-cocoa-soft">The customer is emailed a link to accept or decline.</p>
        </form>
      ) : (
        <p className="type-body mt-2 text-cocoa-body">
          {status === "accepted" ? (
            <>
              The customer accepted.{" "}
              {orderId && (
                <a href={`/admin/orders/${orderId}`} className="font-medium text-rose-text underline underline-offset-4">
                  Open the order
                </a>
              )}
            </>
          ) : status === "declined" ? (
            "The customer declined this quote."
          ) : (
            "This request was cancelled."
          )}
        </p>
      )}
    </section>
  );
}
