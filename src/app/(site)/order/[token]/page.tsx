import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { formatDate, formatPrice } from "@/config/business";
import { site } from "@/config/site";
import { getOrderByToken } from "@/lib/data/orders";
import { getSettings } from "@/lib/data/settings";
import { OrderStatusPanel } from "@/modules/orders/components/order-status-panel";
import { orderReference } from "@/modules/orders/format";

// Private page behind an unguessable link: keep it out of search engines, and don't leak the link to
// other sites through the Referer header.
export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function OrderPage({ params }: PageProps<"/order/[token]">) {
  const { token } = await params;
  const [order, settings] = await Promise.all([getOrderByToken(token), getSettings()]);
  if (!order) notFound();

  const details = [
    { label: "Date needed", value: formatDate(order.dateNeeded) },
    { label: order.fulfilment === "delivery" ? "Delivery to" : "Collection", value: order.fulfilment === "delivery" ? order.address : `From ${site.location}. Ishani will confirm the address and time.` },
    { label: "Notes", value: order.notes },
    { label: "Contact", value: `${order.customerName} · ${order.customerPhone} · ${order.customerEmail}` },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));

  return (
    <>
      <section aria-labelledby="order-title" className="bg-blush px-5 pt-12 pb-28 sm:px-10 lg:pt-16 lg:pb-32">
        <div className="mx-auto max-w-[760px] text-center">
          <p className="type-eyebrow text-rose-text">Order {orderReference(order.id)}</p>
          <h1 id="order-title" className="type-display-lg mt-4">
            Thank you, {order.customerName.split(" ")[0]}!
          </h1>
          <p className="type-body-lg mt-4 text-cocoa-body">
            This page is just for you. Bookmark it, or use the link in your email to come back.
          </p>
        </div>
      </section>

      <div className="bg-cream px-5 pb-16 sm:px-10 lg:pb-20">
        <div className="mx-auto -mt-20 flex max-w-[760px] flex-col gap-8">
          <OrderStatusPanel
            order={{ id: order.id, status: order.status, total: order.total, depositAmount: order.depositAmount, customerEmail: order.customerEmail }}
            bank={settings.bankDetails}
          />

          <section aria-labelledby="items-title" className="rounded-2xl border border-line bg-white p-5 sm:p-8">
            <h2 id="items-title" className="type-title text-cocoa">
              Your order
            </h2>
            <ul className="mt-4 flex flex-col divide-y divide-line">
              {order.items.map((item) => {
                const itemTotal = item.unitPrice * item.quantity + item.cupcakes.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
                return (
                  <li key={item.id} className="flex gap-4 py-4">
                    <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg border-[3px] border-white-choc bg-blush-mist">
                      {item.imageKey && <Image src={item.imageKey} alt="" fill sizes="80px" className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <p className="type-caption-serif text-cocoa">{item.name}</p>
                        <p className="font-bold text-cocoa tabular-nums">{formatPrice(itemTotal)}</p>
                      </div>
                      <dl className="type-small mt-1 flex flex-col gap-0.5 text-cocoa-body">
                        {item.cakeMessage && (
                          <div className="flex gap-1.5">
                            <dt className="text-cocoa-soft">Message:</dt>
                            <dd className="min-w-0 break-words">&ldquo;{item.cakeMessage}&rdquo;</dd>
                          </div>
                        )}
                        {item.cupcakes.length > 0 && (
                          <div className="flex gap-1.5">
                            <dt className="text-cocoa-soft">Cupcakes:</dt>
                            <dd>{item.cupcakes.map((c) => `${c.quantity} ${c.name}`).join(", ")}</dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-2 flex flex-col gap-2 border-t border-line pt-4">
              <div className="flex justify-between">
                <dt className="text-cocoa-body">Total</dt>
                <dd className="type-title text-cocoa tabular-nums">{formatPrice(order.total)}</dd>
              </div>
              <div className="type-small flex justify-between text-cocoa-soft">
                <dt>Deposit</dt>
                <dd className="tabular-nums">{formatPrice(order.depositAmount)}</dd>
              </div>
            </dl>

            <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="type-small text-cocoa-soft">{d.label}</dt>
                  <dd className="mt-0.5 whitespace-pre-line text-cocoa">{d.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
