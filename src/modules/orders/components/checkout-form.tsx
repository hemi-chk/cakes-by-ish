"use client";

import { Loader2, MapPin, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FormError, TextareaField } from "@/components/ui/field";
import { business, formatPrice } from "@/config/business";
import { site } from "@/config/site";
import { londonDatePlus } from "@/lib/dates";
import { useHydrated } from "@/lib/use-hydrated";
import { useZodForm } from "@/lib/use-zod-form";
import { cn } from "@/lib/utils";
import { cartItemTotal, clearCart, useCart, type CartItem } from "@/modules/cart/cart-store";

import { forgetSavedDetails, loadSavedDetails, sameAsSaved, saveDetails, type SavedDetails } from "../saved-details";
import { checkoutRules, checkoutSchema, type CheckoutInput } from "../validation";

/** Checkout page body. Waits for the browser so it can read the cart and any saved details. */
export function Checkout() {
  const hydrated = useHydrated();
  const items = useCart();

  if (!hydrated) {
    return <div aria-hidden="true" className="h-96 animate-pulse rounded-2xl bg-white-choc/70 motion-reduce:animate-none" />;
  }
  return <CheckoutForm items={items} />;
}

function CheckoutForm({ items }: { items: CartItem[] }) {
  const router = useRouter();
  const [saved, setSaved] = useState<SavedDetails | null>(() => loadSavedDetails());
  const form = useZodForm(checkoutSchema, {
    customerName: saved?.customerName ?? "",
    customerPhone: saved?.customerPhone ?? "",
    customerEmail: saved?.customerEmail ?? "",
    fulfilment: "" as CheckoutInput["fulfilment"],
    address: saved?.address ?? "",
    dateNeeded: "",
    notes: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "placed">("idle");
  const [error, setError] = useState<string>();
  const [askToSave, setAskToSave] = useState<{ token: string; details: SavedDetails } | null>(null);

  // Items are frozen once the order is placed, so the summary doesn't empty out behind the pop-up.
  const [placedItems, setPlacedItems] = useState<CartItem[] | null>(null);
  const shown = placedItems ?? items;
  const total = shown.reduce((sum, i) => sum + cartItemTotal(i), 0);

  if (shown.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white-choc px-6 py-14 text-center">
        <h2 className="type-title text-cocoa">Your cart is empty</h2>
        <p className="type-body mt-2 text-cocoa-body">Add a cake first, then come back here to check out.</p>
        <Button asChild className="mt-7">
          <Link href="/cakes">Browse cakes</Link>
        </Button>
      </div>
    );
  }

  function goToOrder(token: string) {
    clearCart();
    router.push(`/order/${token}`);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = form.validate();
    if (!data) {
      setError("Please check the highlighted fields.");
      return;
    }

    setStatus("sending");
    setError(undefined);
    try {
      // TODO(backend): placeOrder server action. Send { checkout: form values, items: each cart line as
      // { cakeId, message, cupcakes: [{ cupcakeTypeId, quantity }] } }, parse with placeOrderSchema, look up
      // prices, save the order (pending_payment) with a fresh access_token, email the order link, notify
      // the admin, and return the token. If a cake is no longer available, return an error naming it.
      await new Promise((resolve) => setTimeout(resolve, 900));
      const token = "demo-order";

      setPlacedItems(items);
      setStatus("placed");
      const details: SavedDetails = {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        address: data.address ?? "",
      };
      if (sameAsSaved(saved, details)) goToOrder(token);
      else setAskToSave({ token, details });
    } catch {
      setStatus("idle");
      setError("We couldn't place your order. Please try again, or message us on WhatsApp.");
    }
  }

  const fulfilment = form.field("fulfilment");
  const notes = form.field("notes");
  const busy = status !== "idle";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-8 rounded-2xl bg-white-choc p-5 shadow-photo sm:p-8">
        <FormError>{error}</FormError>

        <fieldset className="flex flex-col gap-6">
          <legend className="type-title mb-1 text-cocoa">Your details</legend>
          {saved && (
            <p className="type-small -mt-2 text-cocoa-soft">
              We&apos;ve filled in your saved details.{" "}
              <button
                type="button"
                className="font-medium text-rose-text underline underline-offset-4"
                onClick={() => {
                  forgetSavedDetails();
                  setSaved(null);
                }}
              >
                Forget them
              </button>
            </p>
          )}
          <Field label="Your name" autoComplete="name" {...form.field("customerName")} />
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Phone" type="tel" autoComplete="tel" inputMode="tel" {...form.field("customerPhone")} />
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              helper="We'll email you a link to your order"
              {...form.field("customerEmail")}
            />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4" aria-describedby={fulfilment.error ? "fulfilment-error" : undefined}>
          <legend className="type-title mb-1 text-cocoa">Collection or delivery</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <ChoiceCard
              {...fulfilment}
              value="collection"
              checked={fulfilment.value === "collection"}
              icon={<Store aria-hidden="true" className="size-6" strokeWidth={1.7} />}
              title="Collection"
              text={`From ${site.location}`}
              invalid={!!fulfilment.error}
            />
            <ChoiceCard
              {...fulfilment}
              value="delivery"
              checked={fulfilment.value === "delivery"}
              icon={<MapPin aria-hidden="true" className="size-6" strokeWidth={1.7} />}
              title="Delivery"
              text="Ishani will confirm the delivery cost"
              invalid={!!fulfilment.error}
            />
          </div>
          {fulfilment.error && (
            <p id="fulfilment-error" className="text-[13px] text-danger">
              {fulfilment.error}
            </p>
          )}
          {fulfilment.value === "delivery" && (
            <TextareaField
              label="Delivery address"
              autoComplete="street-address"
              maxLength={checkoutRules.addressMax}
              className="[&_textarea]:min-h-[96px]"
              {...form.field("address")}
            />
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-6">
          <legend className="type-title mb-1 text-cocoa">When</legend>
          <Field
            label="Date you need it"
            type="date"
            min={londonDatePlus(business.orders.minNoticeDays)}
            helper={`At least ${business.orders.minNoticeDays} days from today`}
            className="sm:max-w-[280px]"
            {...form.field("dateNeeded")}
          />
          <TextareaField
            label="Notes (optional)"
            placeholder="Allergies, a preferred collection time, anything else we should know"
            maxLength={checkoutRules.notesMax}
            className="[&_textarea]:min-h-[96px]"
            {...notes}
          />
        </fieldset>

        <div className="flex flex-col gap-3 border-t border-line pt-6">
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {status === "sending" ? <Loader2 aria-label="Placing your order" className="animate-spin" /> : `Place order · ${formatPrice(total)}`}
          </Button>
          <p className="type-small text-center text-cocoa-soft">
            No card needed. You&apos;ll pay a deposit by bank transfer on the next page.
          </p>
        </div>
      </form>

      <OrderSummary items={shown} total={total} />

      <Dialog open={askToSave !== null} onOpenChange={(open) => !open && askToSave && goToOrder(askToSave.token)}>
        <DialogContent>
          <DialogTitle>Save your details for next time?</DialogTitle>
          <DialogDescription className="type-body text-cocoa-body">
            We&apos;ll remember your name, phone, email and address on this device only, so your next order is quicker.
          </DialogDescription>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse">
            <Button
              className="sm:flex-1"
              onClick={() => {
                if (askToSave) {
                  saveDetails(askToSave.details);
                  goToOrder(askToSave.token);
                }
              }}
            >
              Yes, save them
            </Button>
            <Button variant="outline" className="sm:flex-1" onClick={() => askToSave && goToOrder(askToSave.token)}>
              No thanks
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type ChoiceCardProps = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon: React.ReactNode;
  title: string;
  text: string;
  invalid: boolean;
};

/** A big tappable radio button with an icon and a line of text. */
function ChoiceCard({ name, value, checked, onChange, icon, title, text, invalid }: ChoiceCardProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-xl border-[1.5px] bg-white p-4 transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cocoa",
        checked ? "border-rose bg-blush-mist" : invalid ? "border-danger" : "border-line-strong hover:bg-blush-mist",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", checked ? "bg-rose text-white" : "bg-blush-soft text-rose-text")}>
        {icon}
      </span>
      <span>
        <span className="block font-medium text-cocoa">{title}</span>
        <span className="type-small block text-cocoa-soft">{text}</span>
      </span>
    </label>
  );
}

function OrderSummary({ items, total }: { items: CartItem[]; total: number }) {
  return (
    <aside aria-label="Your order" className="rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-28">
      <div className="flex items-baseline justify-between">
        <h2 className="type-title text-cocoa">Your order</h2>
        <Link href="/cart" className="type-small font-medium text-rose-text underline underline-offset-4">
          Edit
        </Link>
      </div>
      <ul className="mt-4 flex flex-col divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 py-3">
            <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-md bg-blush-mist">
              {item.imageKey && <Image src={item.imageKey} alt="" fill sizes="56px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <p className="font-medium text-cocoa">{item.name}</p>
                <p className="font-medium text-cocoa tabular-nums">{formatPrice(cartItemTotal(item))}</p>
              </div>
              {item.message && <p className="type-small truncate text-cocoa-soft">&ldquo;{item.message}&rdquo;</p>}
              {item.cupcakes.length > 0 && (
                <p className="type-small text-cocoa-soft">+ {item.cupcakes.reduce((s, c) => s + c.quantity, 0)} cupcakes</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-cocoa-body">Total</span>
        <span className="type-title text-cocoa tabular-nums">{formatPrice(total)}</span>
      </div>
    </aside>
  );
}
