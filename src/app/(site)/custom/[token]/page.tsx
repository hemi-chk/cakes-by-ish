import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { formatDate } from "@/config/business";
import { getCustomRequestByToken, getOrderTokenForCustomRequest } from "@/lib/data/custom-requests";
import { RequestStatusPanel } from "@/modules/custom-requests/components/request-status-panel";
import { customRequestReference } from "@/modules/custom-requests/format";

// Private page behind an unguessable link: keep it out of search engines, and don't leak the link to
// other sites through the Referer header.
export const metadata: Metadata = {
  title: "Your custom request",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function CustomRequestPage({ params }: PageProps<"/custom/[token]">) {
  const { token } = await params;
  const request = await getCustomRequestByToken(token);
  if (!request) notFound();
  const orderToken = request.status === "accepted" ? await getOrderTokenForCustomRequest(request.id) : null;

  const details = [
    request.kind === "cupcakes"
      ? { label: "Number of cupcakes", value: request.size }
      : { label: "Size or servings", value: request.size },
    { label: "Flavour", value: request.flavour },
    { label: "Filling", value: request.filling },
    { label: "Theme or colours", value: request.theme },
    { label: "Date needed", value: formatDate(request.dateNeeded) },
    { label: "Allergies or dietary needs", value: request.allergyNotes },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));

  return (
    <>
      <section aria-labelledby="request-title" className="bg-blush px-5 pt-12 pb-28 sm:px-10 lg:pt-16 lg:pb-32">
        <div className="mx-auto max-w-[760px] text-center">
          <p className="type-eyebrow text-rose-text">Request {customRequestReference(request.id)}</p>
          <h1 id="request-title" className="type-display-lg mt-4">
            {request.kind === "cupcakes" ? "Your custom cupcakes" : "Your custom cake"}
          </h1>
          <p className="type-body-lg mt-4 text-cocoa-body">
            Hi {request.customerName.split(" ")[0]}! This page is just for you. Bookmark it, or use the link in your
            email to come back.
          </p>
        </div>
      </section>

      <div className="bg-cream px-5 pb-16 sm:px-10 lg:pb-20">
        <div className="mx-auto -mt-20 flex max-w-[760px] flex-col gap-8">
          <RequestStatusPanel
            request={{
              id: request.id,
              status: request.status,
              quotedPrice: request.quotedPrice,
              adminNote: request.adminNote,
              customerEmail: request.customerEmail,
            }}
            orderToken={orderToken}
          />

          <section aria-labelledby="details-title" className="rounded-2xl border border-line bg-white p-5 sm:p-8">
            <h2 id="details-title" className="type-title text-cocoa">
              What you asked for
            </h2>

            {request.imageKeys.length > 0 && (
              <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {request.imageKeys.map((key, i) => (
                  <li key={key} className="relative aspect-square overflow-hidden rounded-lg border border-line bg-blush-mist">
                    {/* TODO(backend): private R2 photos, served by a route that checks this request's token */}
                    <Image src={key} alt={`Your reference photo ${i + 1}`} fill sizes="180px" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}

            <p className="type-body mt-6 whitespace-pre-line text-cocoa-body">{request.description}</p>

            <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="type-small text-cocoa-soft">{d.label}</dt>
                  <dd className="mt-0.5 text-cocoa">{d.value}</dd>
                </div>
              ))}
            </dl>

            <p className="type-small mt-6 border-t border-line pt-6 text-cocoa-soft">
              Sent by {request.customerName} · {request.customerEmail} · {request.customerPhone}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
