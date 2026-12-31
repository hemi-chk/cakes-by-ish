"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FormError } from "@/components/ui/field";
import type { OrderStatus } from "@/lib/data/types";

import { adminOrderStatusLabel, orderStatusTone, statusActions, type StatusAction } from "../status";

/** Admin: the order's status and the buttons that move it on. Cancelling asks first. */
export function OrderStatusActions({ initialStatus, reference }: { initialStatus: OrderStatus; reference: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [confirm, setConfirm] = useState<StatusAction | null>(null);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string | null>(null);

  async function change(action: StatusAction) {
    setBusy(action.to);
    setError(undefined);
    try {
      // TODO(backend): updateOrderStatus(orderId, to) server action. Check role === "admin" and
      // canChangeStatus(from, to), save, email the customer where the hint says so, revalidate.
      await new Promise((resolve) => setTimeout(resolve, 600));
      setStatus(action.to);
      setDone(`Updated: ${adminOrderStatusLabel[action.to]}`);
      setConfirm(null);
    } catch {
      setError("We couldn't update the order. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  const actions = statusActions[status];

  return (
    <section aria-labelledby="status-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="status-title" className="type-title text-cocoa">
          Status
        </h2>
        <StatusBadge tone={orderStatusTone[status]} className="text-[13px]">
          {adminOrderStatusLabel[status]}
        </StatusBadge>
      </div>
      <p role="status" className="type-small mt-1 min-h-5 text-success">
        {done}
      </p>
      <FormError>{error}</FormError>

      {actions.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-3">
          {actions.map((a) => (
            <li key={a.to}>
              <Button
                variant={a.tone === "primary" ? "default" : "outline"}
                className={a.tone === "danger" ? "w-full border-danger text-danger hover:bg-danger-bg" : "w-full"}
                disabled={busy !== null}
                onClick={() => (a.tone === "danger" ? setConfirm(a) : change(a))}
              >
                {busy === a.to ? <Loader2 aria-label="Updating" className="animate-spin" /> : a.label}
              </Button>
              <p className="type-small mt-1.5 text-center text-cocoa-soft">{a.hint}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="type-body mt-2 text-cocoa-body">
          {status === "completed" ? "This order is finished." : "This order was cancelled."}
        </p>
      )}

      <Dialog open={confirm !== null} onOpenChange={(open) => !open && busy === null && setConfirm(null)}>
        <DialogContent>
          <DialogTitle>Cancel order {reference}?</DialogTitle>
          <DialogDescription className="type-body text-cocoa-body">
            The customer will be emailed that it&apos;s cancelled. If they&apos;ve paid a deposit, sort out any refund with
            them directly.
          </DialogDescription>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse">
            <Button className="bg-danger hover:bg-[#8f1c13] sm:flex-1" disabled={busy !== null} onClick={() => confirm && change(confirm)}>
              {busy ? <Loader2 aria-label="Cancelling" className="animate-spin" /> : "Yes, cancel it"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" className="sm:flex-1" disabled={busy !== null}>
                Keep the order
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
