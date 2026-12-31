"use client";

import { Check, Clock, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { WhatsAppIcon } from "@/components/brand/social-icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FormError } from "@/components/ui/field";
import { formatPrice } from "@/config/business";
import type { CustomRequest, CustomRequestStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

import { customRequestWhatsappUrl } from "../format";

type Props = {
  request: Pick<CustomRequest, "id" | "status" | "quotedPrice" | "adminNote" | "customerEmail">;
  orderToken: string | null;
};

/**
 * The top of a custom request's private page: where the request is up to and what the customer can do
 * next. When a quote is in: Accept & continue, Chat on WhatsApp, or Decline.
 */
export function RequestStatusPanel({ request, orderToken: initialOrderToken }: Props) {
  const [status, setStatus] = useState<CustomRequestStatus>(request.status);
  const [orderToken, setOrderToken] = useState(initialOrderToken);
  const [busy, setBusy] = useState<"accept" | "decline" | null>(null);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [error, setError] = useState<string>();
  const whatsapp = customRequestWhatsappUrl(request.id);

  async function accept() {
    setBusy("accept");
    setError(undefined);
    try {
      // TODO(backend): acceptQuote(token) server action. Checks the token and that the status is still
      // "quoted", sets it to "accepted", creates the order (pending_payment, unit price = quoted price)
      // with its own access_token, emails the order link, and returns that token.
      await new Promise((resolve) => setTimeout(resolve, 800));
      setOrderToken("demo-order");
      setStatus("accepted");
    } catch {
      setError("We couldn't accept the quote. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function decline() {
    setBusy("decline");
    setError(undefined);
    try {
      // TODO(backend): declineQuote(token) server action: checks the token and status "quoted", sets "declined".
      await new Promise((resolve) => setTimeout(resolve, 600));
      setStatus("declined");
      setDeclineOpen(false);
    } catch {
      setError("We couldn't decline the quote. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="rounded-2xl bg-white-choc p-5 shadow-photo sm:p-8">
      {(status === "pending" || status === "quoted" || status === "accepted") && <Progress status={status} />}

      <div aria-live="polite" className={cn(status !== "declined" && status !== "cancelled" && "mt-8")}>
        {status === "pending" && (
          <StatusMessage icon="clock" title="Ishani is looking at your design">
            We&apos;ll email you at <strong className="font-medium text-cocoa">{request.customerEmail}</strong> as soon as your
            price is ready. Nothing to pay yet.
          </StatusMessage>
        )}

        {status === "quoted" && request.quotedPrice !== null && (
          <div>
            <p className="type-eyebrow text-rose-text">Your price</p>
            <p className="type-display-lg mt-2 text-cocoa">{formatPrice(request.quotedPrice)}</p>
            {request.adminNote && (
              <blockquote className="type-body mt-5 rounded-xl border-l-4 border-rose bg-cream px-5 py-4 text-cocoa-body">
                {request.adminNote}
                <footer className="type-small mt-2 text-cocoa-soft">— Ishani</footer>
              </blockquote>
            )}
            <p className="type-small mt-5 text-cocoa-soft">
              Accept to turn this into an order. You&apos;ll then pay a deposit by bank transfer to secure your date.
            </p>
            <div className="mt-4">
              <FormError>{error}</FormError>
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button size="lg" onClick={accept} disabled={busy !== null}>
                {busy === "accept" ? <Loader2 aria-label="Accepting" className="animate-spin" /> : "Accept & continue"}
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Chat on WhatsApp
                </a>
              </Button>
              <Button variant="link" className="sm:ml-auto" onClick={() => setDeclineOpen(true)} disabled={busy !== null}>
                Decline quote
              </Button>
            </div>
          </div>
        )}

        {status === "accepted" && (
          <StatusMessage icon="check" title="Quote accepted. Thank you!">
            Your order has been created. Pay the deposit on your order page to secure your date. We&apos;ve emailed you
            the link too.
            {orderToken && (
              <span className="mt-5 block">
                <Button asChild>
                  <Link href={`/order/${orderToken}`}>Go to your order</Link>
                </Button>
              </span>
            )}
          </StatusMessage>
        )}

        {status === "declined" && (
          <StatusMessage title="You declined this quote">
            No problem. If you&apos;d like to change something about the design, message Ishani on WhatsApp or send a new
            request.
            <span className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="outline">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Chat on WhatsApp
                </a>
              </Button>
              <Button asChild variant="soft">
                <Link href="/custom-cakes">Send a new request</Link>
              </Button>
            </span>
          </StatusMessage>
        )}

        {status === "cancelled" && (
          <StatusMessage title="This request was cancelled">
            If you think this is a mistake, please message Ishani on WhatsApp.
          </StatusMessage>
        )}
      </div>

      <Dialog open={declineOpen} onOpenChange={(open) => busy === null && setDeclineOpen(open)}>
        <DialogContent>
          <DialogTitle>Decline this quote?</DialogTitle>
          <DialogDescription className="type-body text-cocoa-body">
            Ishani won&apos;t go ahead with this order. If it&apos;s just the price or a detail, it might be worth a quick chat on
            WhatsApp first.
          </DialogDescription>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse">
            <Button onClick={decline} disabled={busy !== null} className="sm:flex-1">
              {busy === "decline" ? <Loader2 aria-label="Declining" className="animate-spin" /> : "Yes, decline"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" className="sm:flex-1" disabled={busy !== null}>
                Keep the quote
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const steps = ["Request sent", "Price ready", "Accepted"] as const;
const stepIndex = { pending: 0, quoted: 1, accepted: 2 } as const;

function Progress({ status }: { status: keyof typeof stepIndex }) {
  const current = stepIndex[status];
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Progress">
      {steps.map((label, i) => {
        const done = i <= current;
        return (
          <li key={label} aria-current={i === current ? "step" : undefined} className="flex flex-col gap-2">
            <span className={cn("h-1.5 rounded-full", done ? "bg-rose" : "bg-line")} />
            <span className={cn("type-small", done ? "font-medium text-cocoa" : "text-cocoa-soft")}>
              {done && <span className="sr-only">Done: </span>}
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function StatusMessage({ icon, title, children }: { icon?: "clock" | "check"; title: string; children: React.ReactNode }) {
  const Icon = icon === "check" ? Check : Clock;
  return (
    <div className="flex gap-4">
      {icon && (
        <span
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full",
            icon === "check" ? "bg-success-bg text-success" : "bg-blush-soft text-rose-text",
          )}
        >
          <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
        </span>
      )}
      <div>
        <h2 className="type-title text-cocoa">{title}</h2>
        <p className="type-body mt-2 text-cocoa-body">{children}</p>
      </div>
    </div>
  );
}
