import { ChevronRight, ClipboardCheck, FileCheck, MessageSquareQuote, Plus, Star, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { Button } from "@/components/ui/button";
import { business, formatDate, formatPrice } from "@/config/business";
import { getCustomRequestsForAdmin } from "@/lib/data/custom-requests";
import { getOrdersForAdmin } from "@/lib/data/orders";
import { getAllReviewsForAdmin } from "@/lib/data/reviews";
import { cn } from "@/lib/utils";
import { orderReference } from "@/modules/orders/format";
import { adminOrderStatusLabel } from "@/modules/orders/status";

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: business.timeZone }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default async function AdminHome() {
  await connection(); // render on every visit: the greeting and counts must be live, not from build time
  const [orders, requests, reviews] = await Promise.all([getOrdersForAdmin(), getCustomRequestsForAdmin(), getAllReviewsForAdmin()]);

  const todo: { label: string; count: number; href: string; icon: LucideIcon; urgent?: boolean }[] = [
    { label: "Payment slips to check", count: orders.filter((o) => o.status === "slip_uploaded").length, href: "/admin/orders?filter=action", icon: FileCheck, urgent: true },
    { label: "Custom requests to quote", count: requests.filter((r) => r.status === "pending").length, href: "/admin/orders?tab=custom&filter=quote", icon: MessageSquareQuote, urgent: true },
    { label: "Reviews to approve", count: reviews.filter((r) => !r.approved).length, href: "/admin/reviews", icon: Star },
    { label: "Waiting for a deposit", count: orders.filter((o) => o.status === "pending_payment").length, href: "/admin/orders?filter=deposit", icon: ClipboardCheck },
  ];

  const upcoming = orders
    .filter((o) => ["confirmed", "in_progress", "ready", "slip_uploaded"].includes(o.status))
    .sort((a, b) => a.dateNeeded.localeCompare(b.dateNeeded))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="type-eyebrow text-rose-text">{greeting()}</p>
          <h1 className="type-display-md mt-2">Hi Ishani</h1>
        </div>
        <Button asChild>
          <Link href="/admin/cakes/new">
            <Plus /> Add a cake
          </Link>
        </Button>
      </div>

      <section aria-labelledby="todo-title">
        <h2 id="todo-title" className="type-title text-cocoa">
          Needs you
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {todo.map(({ label, count, href, icon: Icon, urgent }) => (
            <li key={label}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-4 rounded-2xl border bg-white p-4 transition-colors hover:bg-blush-mist",
                  count > 0 && urgent ? "border-rose" : "border-line",
                )}
              >
                <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", count > 0 ? "bg-blush-soft text-rose-text" : "bg-cream text-cocoa-soft")}>
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.7} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[28px] leading-none font-bold text-cocoa tabular-nums">{count}</span>
                  <span className="type-small mt-1 block text-cocoa-body">{label}</span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5 text-cocoa-soft" strokeWidth={1.8} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="type-title text-cocoa">
          Coming up
        </h2>
        {upcoming.length > 0 ? (
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {upcoming.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-blush-mist/60">
                  <div className="min-w-0">
                    <p className="font-medium text-cocoa">
                      {formatDate(o.dateNeeded)} · {o.fulfilment === "delivery" ? "Delivery" : "Collection"}
                    </p>
                    <p className="type-small truncate text-cocoa-soft">
                      {orderReference(o.id)} · {o.customerName} · {o.items.map((i) => i.name).join(", ")}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-cocoa tabular-nums">{formatPrice(o.total)}</p>
                    <p className="type-small text-rose-text">{adminOrderStatusLabel[o.status]}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-body mt-3 text-cocoa-body">Nothing booked yet.</p>
        )}
      </section>
    </div>
  );
}
