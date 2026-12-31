import { ChevronLeft, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CustomerContact } from "@/components/admin/customer-contact";
import { formatDate, formatDateTime } from "@/config/business";
import { getCustomRequestByIdForAdmin, getOrderIdForCustomRequest } from "@/lib/data/custom-requests";
import { QuoteForm } from "@/modules/custom-requests/components/quote-form";
import { customRequestReference } from "@/modules/custom-requests/format";

async function load(id: string) {
  return /^\d+$/.test(id) ? getCustomRequestByIdForAdmin(Number(id)) : null;
}

export async function generateMetadata({ params }: PageProps<"/admin/requests/[id]">): Promise<Metadata> {
  const request = await load((await params).id);
  return { title: request ? `Request ${customRequestReference(request.id)}` : "Request not found" };
}

export default async function AdminRequestPage({ params }: PageProps<"/admin/requests/[id]">) {
  const request = await load((await params).id);
  if (!request) notFound();
  const orderId = request.status === "accepted" ? await getOrderIdForCustomRequest(request.id) : null;
  const reference = customRequestReference(request.id);

  const details = [
    { label: request.kind === "cupcakes" ? "Number of cupcakes" : "Size or servings", value: request.size },
    { label: "Date needed", value: formatDate(request.dateNeeded) },
    { label: "Flavour", value: request.flavour },
    { label: "Filling", value: request.filling },
    { label: "Theme or colours", value: request.theme },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));

  return (
    <div className="mx-auto flex max-w-[880px] flex-col gap-5">
      <div>
        <Link href="/admin/orders?tab=custom" className="type-small -ml-1 inline-flex h-11 items-center gap-1 font-medium text-rose-text">
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.8} /> Custom requests
        </Link>
        <h1 className="type-display-md">
          {request.kind === "cupcakes" ? "Custom cupcakes" : "Custom cake"} <span className="text-cocoa-soft">· {reference}</span>
        </h1>
        <p className="type-small mt-1 text-cocoa-soft">Sent {formatDateTime(request.createdAt)}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="flex flex-col gap-5">
          <section aria-labelledby="photos-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="photos-title" className="type-title text-cocoa">
              Their photos
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {request.imageKeys.map((key, i) => (
                <li key={key}>
                  {/* TODO(backend): private R2 photos, served through an admin-only route */}
                  <a href={key} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden rounded-xl border border-line hover:opacity-90">
                    {/* eslint-disable-next-line @next/next/no-img-element -- private reference photo */}
                    <img src={key} alt={`Reference photo ${i + 1}`} className="size-full object-cover" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="type-small mt-2 text-cocoa-soft">Tap a photo to open it full size.</p>
          </section>

          <section aria-labelledby="details-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="details-title" className="type-title text-cocoa">
              What they&apos;d like
            </h2>
            <p className="type-body mt-3 whitespace-pre-line text-cocoa">{request.description}</p>
            {request.allergyNotes && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#FBEBD0] px-4 py-3 text-[#7A4A0E]">
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" strokeWidth={1.8} />
                <span>
                  <span className="font-bold">Allergies: </span>
                  {request.allergyNotes}
                </span>
              </p>
            )}
            <dl className="mt-5 grid gap-x-8 gap-y-4 border-t border-line pt-5 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="type-small text-cocoa-soft">{d.label}</dt>
                  <dd className="mt-0.5 text-cocoa">{d.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-24">
          <QuoteForm
            key={request.id}
            request={{
              status: request.status,
              quotedPrice: request.quotedPrice,
              adminNote: request.adminNote,
              quotedAt: request.quotedAt,
              customerEmail: request.customerEmail,
            }}
            orderId={orderId}
          />
          <CustomerContact name={request.customerName} phone={request.customerPhone} email={request.customerEmail} reference={reference} kind="custom request" />
        </div>
      </div>
    </div>
  );
}
