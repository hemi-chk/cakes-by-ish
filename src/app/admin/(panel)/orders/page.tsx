import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { StatusBadge } from "@/components/admin/status-badge";
import { formatDate, formatPrice } from "@/config/business";
import { getCustomRequestsForAdmin } from "@/lib/data/custom-requests";
import { getOrdersForAdmin } from "@/lib/data/orders";
import { cn } from "@/lib/utils";
import { customRequestReference, customRequestStatusLabel } from "@/modules/custom-requests/format";
import { orderReference } from "@/modules/orders/format";
import { adminOrderStatusLabel, customRequestFilters, customRequestStatusTone, orderFilters, orderStatusTone } from "@/modules/orders/status";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const params = await searchParams;
  const tab = params.tab === "custom" ? "custom" : "orders";
  const filterId = typeof params.filter === "string" ? params.filter : "all";
  const [orders, requests] = await Promise.all([getOrdersForAdmin(), getCustomRequestsForAdmin()]);
  const toQuote = requests.filter((r) => r.status === "pending").length;
  const slipsToCheck = orders.filter((o) => o.status === "slip_uploaded").length;

  return (
    <div className="flex flex-col gap-5">
      <h1 className="type-display-md">Orders</h1>

      <nav aria-label="Order type" className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-line sm:inline-grid sm:w-auto sm:self-start">
        <TabLink href="/admin/orders" active={tab === "orders"} count={slipsToCheck}>
          Orders
        </TabLink>
        <TabLink href="/admin/orders?tab=custom" active={tab === "custom"} count={toQuote}>
          Custom requests
        </TabLink>
      </nav>

      {tab === "orders" ? (
        <OrdersTab orders={orders} filterId={filterId} />
      ) : (
        <CustomTab requests={requests} filterId={filterId} />
      )}
    </div>
  );
}

function TabLink({ href, active, count, children }: { href: string; active: boolean; count: number; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors",
        active ? "bg-rose text-white" : "text-cocoa hover:bg-blush-mist",
      )}
    >
      {children}
      {count > 0 && (
        <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold", active ? "bg-white text-rose-text" : "bg-rose text-white")}>
          {count}
        </span>
      )}
    </Link>
  );
}

function FilterPills({ base, filters, activeId }: { base: string; filters: { id: string; label: string; count: number }[]; activeId: string }) {
  return (
    <nav aria-label="Filter" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
      {filters.map((f) => {
        const active = f.id === activeId;
        return (
          <Link
            key={f.id}
            href={f.id === "all" ? base : `${base}${base.includes("?") ? "&" : "?"}filter=${f.id}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[14px] font-medium whitespace-nowrap transition-colors",
              active ? "border-rose bg-rose text-white" : "border-line-strong bg-white text-cocoa hover:bg-blush-mist",
            )}
          >
            {f.label}
            <span className={cn("tabular-nums", active ? "text-white/85" : "text-cocoa-soft")}>{f.count}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function OrdersTab({ orders, filterId }: { orders: Awaited<ReturnType<typeof getOrdersForAdmin>>; filterId: string }) {
  const active = orderFilters.find((f) => f.id === filterId) ?? orderFilters[orderFilters.length - 1];
  const shown = orders
    .filter((o) => active.statuses.includes(o.status))
    // Soonest date first for live orders; newest first for finished ones.
    .sort((a, b) => (["completed", "cancelled"].includes(a.status) ? b.dateNeeded.localeCompare(a.dateNeeded) : a.dateNeeded.localeCompare(b.dateNeeded)));

  return (
    <>
      <FilterPills
        base="/admin/orders"
        activeId={active.id}
        filters={orderFilters.map((f) => ({ id: f.id, label: f.label, count: orders.filter((o) => f.statuses.includes(o.status)).length }))}
      />
      {shown.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {shown.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-blush-mist/60">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-cocoa">{o.customerName}</span>
                    <StatusBadge tone={orderStatusTone[o.status]}>{adminOrderStatusLabel[o.status]}</StatusBadge>
                  </div>
                  <p className="type-small mt-1 text-cocoa-body">
                    {formatDate(o.dateNeeded)} · {o.fulfilment === "delivery" ? "Delivery" : "Collection"}
                  </p>
                  <p className="type-small truncate text-cocoa-soft">
                    {orderReference(o.id)} · {o.items.map((i) => i.name).join(", ")}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-cocoa tabular-nums">{formatPrice(o.total)}</span>
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-cocoa-soft" strokeWidth={1.8} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No orders here.</Empty>
      )}
    </>
  );
}

function CustomTab({ requests, filterId }: { requests: Awaited<ReturnType<typeof getCustomRequestsForAdmin>>; filterId: string }) {
  const active = customRequestFilters.find((f) => f.id === filterId) ?? customRequestFilters[customRequestFilters.length - 1];
  const shown = requests.filter((r) => active.statuses.includes(r.status)).sort((a, b) => a.dateNeeded.localeCompare(b.dateNeeded));

  return (
    <>
      <FilterPills
        base="/admin/orders?tab=custom"
        activeId={active.id}
        filters={customRequestFilters.map((f) => ({ id: f.id, label: f.label, count: requests.filter((r) => f.statuses.includes(r.status)).length }))}
      />
      {shown.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/requests/${r.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-blush-mist/60">
                <span className="relative aspect-square w-14 shrink-0 overflow-hidden rounded-lg bg-blush-mist">
                  {r.imageKeys[0] && (
                    // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                    <img src={r.imageKeys[0]} alt="" className="size-full object-cover" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-cocoa">{r.customerName}</span>
                    <StatusBadge tone={customRequestStatusTone[r.status]}>{customRequestStatusLabel[r.status]}</StatusBadge>
                  </div>
                  <p className="type-small mt-1 text-cocoa-body">
                    {r.kind === "cupcakes" ? `${r.size} cupcakes` : "Cake"} · {formatDate(r.dateNeeded)}
                  </p>
                  <p className="type-small truncate text-cocoa-soft">
                    {customRequestReference(r.id)} · {r.description}
                  </p>
                </div>
                {r.quotedPrice !== null && <span className="shrink-0 font-bold text-cocoa tabular-nums">{formatPrice(r.quotedPrice)}</span>}
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-cocoa-soft" strokeWidth={1.8} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No custom requests here.</Empty>
      )}
    </>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="type-body rounded-2xl border border-dashed border-line-strong bg-white/60 p-8 text-center text-cocoa-body">{children}</p>;
}
