import { ChevronLeft, ExternalLink, FileText, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CustomerContact } from "@/components/admin/customer-contact";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, formatPrice } from "@/config/business";
import { getOrderByIdForAdmin } from "@/lib/data/orders";
import { customRequestReference } from "@/modules/custom-requests/format";
import { OrderStatusActions } from "@/modules/orders/components/order-status-actions";
import { orderReference } from "@/modules/orders/format";

async function load(id: string) {
  return /^\d+$/.test(id) ? getOrderByIdForAdmin(Number(id)) : null;
}

export async function generateMetadata({ params }: PageProps<"/admin/orders/[id]">): Promise<Metadata> {
  const order = await load((await params).id);
  return { title: order ? `Order ${orderReference(order.id)}` : "Order not found" };
}

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const order = await load((await params).id);
  if (!order) notFound();

  const reference = orderReference(order.id);
  const slip = order.slips[0];

  return (
    <div className="mx-auto flex max-w-[880px] flex-col gap-5">
      <div>
        <Link href="/admin/orders" className="type-small -ml-1 inline-flex h-11 items-center gap-1 font-medium text-rose-text">
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.8} /> Orders
        </Link>
        <h1 className="type-display-md">
          {order.customerName} <span className="text-cocoa-soft">· {reference}</span>
        </h1>
        <p className="type-small mt-1 text-cocoa-soft">Placed {formatDateTime(order.createdAt)}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex flex-col gap-5">
          {/* When and where */}
          <section aria-labelledby="when-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="when-title" className="type-title text-cocoa">
              {formatDate(order.dateNeeded)}
            </h2>
            <p className="mt-1 font-medium text-rose-text">{order.fulfilment === "delivery" ? "Delivery" : "Collection"}</p>
            {order.fulfilment === "delivery" && order.address && (
              <div className="mt-3 flex items-start justify-between gap-3">
                <p className="whitespace-pre-line text-cocoa">{order.address}</p>
                <Button asChild variant="outline" size="default" className="shrink-0 px-4">
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address.replace(/\n/g, ", "))}`} target="_blank" rel="noopener noreferrer">
                    <MapPin /> Map
                  </a>
                </Button>
              </div>
            )}
            {order.notes && (
              <p className="type-body mt-4 rounded-xl bg-cream px-4 py-3 text-cocoa-body">
                <span className="font-medium text-cocoa">Notes: </span>
                {order.notes}
              </p>
            )}
          </section>

          {/* What to bake */}
          <section aria-labelledby="items-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="items-title" className="type-title text-cocoa">
              What to bake
            </h2>
            <ul className="mt-3 flex flex-col divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <span className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg bg-blush-mist">
                    {item.imageKey && (
                      // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
                      <img src={item.imageKey} alt="" className="size-full object-cover" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-cocoa">
                      {item.quantity > 1 && `${item.quantity} × `}
                      {item.name}
                    </p>
                    {item.cakeMessage && (
                      <p className="mt-1.5 rounded-lg bg-blush-mist px-3 py-2 text-cocoa">
                        <span className="type-small block text-cocoa-soft">Message on the cake</span>
                        &ldquo;{item.cakeMessage}&rdquo;
                      </p>
                    )}
                    {item.cupcakes.length > 0 && (
                      <ul className="type-small mt-2 text-cocoa-body">
                        {item.cupcakes.map((c) => (
                          <li key={c.id}>
                            {c.quantity} × {c.name} cupcakes
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {order.customRequestId && (
              <Link href={`/admin/requests/${order.customRequestId}`} className="type-small mt-2 inline-flex h-11 items-center gap-1.5 font-medium text-rose-text">
                From custom request {customRequestReference(order.customRequestId)} <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.8} />
              </Link>
            )}
          </section>

          {/* Payment */}
          <section aria-labelledby="payment-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="payment-title" className="type-title text-cocoa">
              Payment
            </h2>
            <dl className="mt-3 flex flex-col gap-1.5">
              <div className="flex justify-between">
                <dt className="text-cocoa-body">Total</dt>
                <dd className="font-bold text-cocoa tabular-nums">{formatPrice(order.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa-body">Deposit</dt>
                <dd className="text-cocoa tabular-nums">{formatPrice(order.depositAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa-body">Still to pay</dt>
                <dd className="text-cocoa tabular-nums">{formatPrice(order.total - order.depositAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa-body">Bank reference</dt>
                <dd className="font-medium text-rose-text">{reference}</dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-line pt-5">
              <h3 className="font-medium text-cocoa">Payment slip</h3>
              {slip ? (
                <>
                  <p className="type-small text-cocoa-soft">Uploaded {formatDateTime(slip.uploadedAt)}</p>
                  {/* TODO(backend): serve the private R2 slip through an admin-only route */}
                  {slip.contentType === "application/pdf" ? (
                    <Button asChild variant="outline" className="mt-3">
                      <a href={slip.r2Key} target="_blank" rel="noopener noreferrer">
                        <FileText /> Open PDF
                      </a>
                    </Button>
                  ) : (
                    <a href={slip.r2Key} target="_blank" rel="noopener noreferrer" className="mt-3 block w-full max-w-[240px] overflow-hidden rounded-xl border border-line hover:opacity-90">
                      {/* eslint-disable-next-line @next/next/no-img-element -- private slip preview */}
                      <img src={slip.r2Key} alt={`Payment slip for ${reference}`} className="w-full" />
                      <span className="type-small block bg-cream px-3 py-2 text-center font-medium text-rose-text">Tap to open full size</span>
                    </a>
                  )}
                </>
              ) : (
                <p className="type-small mt-1 text-cocoa-soft">No slip yet.</p>
              )}
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-24">
          <OrderStatusActions key={order.id} initialStatus={order.status} reference={reference} />

          <CustomerContact name={order.customerName} phone={order.customerPhone} email={order.customerEmail} reference={reference} kind="order" />
        </div>
      </div>
    </div>
  );
}
