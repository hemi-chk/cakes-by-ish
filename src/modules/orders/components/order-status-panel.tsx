"use client";

import { Check, CircleAlert, Clock, Copy, FileText, Loader2, Upload, X } from "lucide-react";
import { useId, useState } from "react";

import { WhatsAppIcon } from "@/components/brand/social-icons";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { formatPrice } from "@/config/business";
import type { Order, OrderStatus, Settings } from "@/lib/data/types";
import { cn } from "@/lib/utils";

import { orderReference, orderWhatsappUrl } from "../format";
import { checkSlip } from "../validation";

type Props = {
  order: Pick<Order, "id" | "status" | "total" | "depositAmount" | "customerEmail">;
  bank: Settings["bankDetails"];
};

/**
 * Top of an order's private page: progress, and while the deposit is unpaid, the bank details and the
 * payment slip upload.
 */
export function OrderStatusPanel({ order, bank }: Props) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const reference = orderReference(order.id);
  const whatsapp = orderWhatsappUrl(order.id);

  return (
    <div className="rounded-2xl bg-white-choc p-5 shadow-photo sm:p-8">
      {status !== "cancelled" && <Progress status={status} />}

      <div aria-live="polite" className={cn(status !== "cancelled" && "mt-8")}>
        {status === "pending_payment" && (
          <PayDeposit
            reference={reference}
            deposit={order.depositAmount}
            total={order.total}
            bank={bank}
            onUploaded={() => setStatus("slip_uploaded")}
          />
        )}
        {status === "slip_uploaded" && (
          <StatusMessage icon="clock" title="Thanks! Ishani is checking your payment">
            We&apos;ll email you at <strong className="font-medium text-cocoa">{order.customerEmail}</strong> once your order is
            confirmed.
          </StatusMessage>
        )}
        {status === "confirmed" && (
          <StatusMessage icon="check" title="Your order is confirmed">
            Your deposit has been received and your date is booked.
          </StatusMessage>
        )}
        {status === "in_progress" && (
          <StatusMessage icon="check" title="Your cake is being baked">
            Ishani is working on your order. We&apos;ll let you know when it&apos;s ready.
          </StatusMessage>
        )}
        {status === "ready" && (
          <StatusMessage icon="check" title="Your order is ready!">
            It&apos;s ready for collection or on its way to you.
          </StatusMessage>
        )}
        {status === "completed" && (
          <StatusMessage icon="check" title="Enjoy your cake!">
            Thank you for ordering from Cakes by Ish. We&apos;d love a review if you have a moment.
          </StatusMessage>
        )}
        {status === "cancelled" && (
          <StatusMessage title="This order was cancelled">If you think this is a mistake, please message Ishani on WhatsApp.</StatusMessage>
        )}
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <Button asChild variant="link" className="h-11 gap-2">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" />
            Questions? Chat with Ishani on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}

function PayDeposit({
  reference,
  deposit,
  total,
  bank,
  onUploaded,
}: {
  reference: string;
  deposit: number;
  total: number;
  bank: Settings["bankDetails"];
  onUploaded: () => void;
}) {
  const inputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const problem = checkSlip(file);
    setFileError(problem);
    if (problem || !file) return;

    setSending(true);
    setError(undefined);
    try {
      // TODO(backend): uploadSlip(token, FormData) server action / route. Checks the token and that the
      // status is pending_payment, checks the file again with checkSlip, stores it in the private R2
      // bucket, adds a payment_slips row, sets status slip_uploaded and notifies the admin.
      await new Promise((resolve) => setTimeout(resolve, 900));
      onUploaded();
    } catch {
      setError("We couldn't upload your slip. Please try again, or send it to Ishani on WhatsApp.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <h2 className="type-title text-cocoa">Pay your deposit to secure your date</h2>
      <p className="type-body mt-2 text-cocoa-body">
        Send <strong className="font-bold text-cocoa">{formatPrice(deposit)}</strong> by bank transfer, then upload the
        slip or a screenshot below. The rest ({formatPrice(total - deposit)}) is paid later; Ishani will let you know how.
      </p>

      <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
        <CopyRow label="Amount" value={formatPrice(deposit)} copyValue={(deposit / 100).toFixed(2)} />
        <CopyRow label="Reference" value={reference} highlight />
        <CopyRow label="Account name" value={bank.accountName} />
        <CopyRow label="Bank" value={bank.bank} copy={false} />
        <CopyRow label="Sort code" value={bank.sortCode} />
        <CopyRow label="Account number" value={bank.accountNumber} />
      </dl>
      <p className="type-small mt-2 text-cocoa-soft">
        Please use <strong className="font-medium text-cocoa">{reference}</strong> as the payment reference so Ishani can
        match it to your order.
      </p>

      <form noValidate onSubmit={upload} className="mt-7">
        <FormError>{error}</FormError>
        <p className="mt-2 text-sm font-medium text-cocoa">Payment slip</p>
        {file ? (
          <div className="mt-2 flex items-center gap-3 rounded-xl border border-line-strong bg-white px-4 py-3">
            <FileText aria-hidden="true" className="size-6 shrink-0 text-rose-text" strokeWidth={1.7} />
            <span className="min-w-0 flex-1 truncate text-cocoa">{file.name}</span>
            <button
              type="button"
              aria-label="Remove file"
              onClick={() => {
                setFile(null);
                setFileError(null);
              }}
              className="flex size-11 items-center justify-center rounded-[4px] text-cocoa hover:bg-blush-mist"
            >
              <X aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </button>
          </div>
        ) : (
          <label
            htmlFor={inputId}
            className={cn(
              "mt-2 flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed bg-white px-4 py-5 text-center transition-colors hover:bg-blush-mist",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cocoa",
              fileError ? "border-danger" : "border-line-strong",
            )}
          >
            <Upload aria-hidden="true" className="size-6 text-rose-text" strokeWidth={1.7} />
            <span className="font-medium text-cocoa">Choose a file</span>
            <span className="type-small text-cocoa-soft">PDF or photo, up to 10 MB</span>
            <input
              id={inputId}
              type="file"
              accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              aria-describedby={fileError ? `${inputId}-error` : undefined}
              className="sr-only"
              onChange={(e) => {
                const picked = e.target.files?.[0] ?? null;
                e.target.value = "";
                setFile(picked);
                setFileError(picked ? checkSlip(picked) : null);
              }}
            />
          </label>
        )}
        {fileError && (
          <p id={`${inputId}-error`} className="mt-2 flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
            {fileError}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-5 w-full sm:w-auto" disabled={sending}>
          {sending ? <Loader2 aria-label="Uploading" className="animate-spin" /> : "Upload slip"}
        </Button>
      </form>
    </div>
  );
}

function CopyRow({
  label,
  value,
  copyValue = value,
  copy = true,
  highlight = false,
}: {
  label: string;
  value: string;
  copyValue?: string;
  copy?: boolean;
  highlight?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 bg-white px-4 py-2.5">
      <div className="min-w-0">
        <dt className="type-small text-cocoa-soft">{label}</dt>
        <dd className={cn("font-medium tabular-nums", highlight ? "text-rose-text" : "text-cocoa")}>{value}</dd>
      </div>
      {copy && (
        <button
          type="button"
          aria-label={copied ? `${label} copied` : `Copy ${label.toLowerCase()}`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copyValue);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {
              // Clipboard blocked: they can still select the text.
            }
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-[4px] text-cocoa-soft transition-colors hover:bg-blush-mist hover:text-cocoa"
        >
          {copied ? <Check aria-hidden="true" className="size-5 text-success" /> : <Copy aria-hidden="true" className="size-5" strokeWidth={1.7} />}
        </button>
      )}
    </div>
  );
}

const steps: { label: string; statuses: OrderStatus[] }[] = [
  { label: "Placed", statuses: ["pending_payment"] },
  { label: "Deposit paid", statuses: ["slip_uploaded", "confirmed"] },
  { label: "Being baked", statuses: ["in_progress"] },
  { label: "Ready", statuses: ["ready", "completed"] },
];

function Progress({ status }: { status: OrderStatus }) {
  const current = steps.findIndex((s) => s.statuses.includes(status));
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Progress">
      {steps.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step.label} aria-current={i === current ? "step" : undefined} className="flex flex-col gap-2">
            <span className={cn("h-1.5 rounded-full", done ? "bg-rose" : "bg-line")} />
            <span className={cn("type-small leading-tight", done ? "font-medium text-cocoa" : "text-cocoa-soft")}>
              {done && <span className="sr-only">Done: </span>}
              {step.label}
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
