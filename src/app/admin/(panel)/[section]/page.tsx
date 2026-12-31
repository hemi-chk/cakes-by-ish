import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";

// Admin sections that aren't built yet. Each one is removed from here when its own page lands.
const upcoming: Record<string, { title: string; text: string }> = {
  orders: { title: "Orders", text: "Standard orders and custom requests, payment slips and status updates." },
  reviews: { title: "Reviews", text: "Approve new reviews before they appear on the site, or hide them." },
  cupcakes: { title: "Cupcakes", text: "Cupcake flavours, prices, photos and the Available switch." },
  announcements: { title: "Announcements", text: "The banner message at the top of the homepage, with start and end dates." },
  settings: { title: "Settings", text: "WhatsApp number, bank details and deposit percentage." },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(upcoming).map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<"/admin/[section]">): Promise<Metadata> {
  return { title: upcoming[(await params).section]?.title };
}

export default async function UpcomingSection({ params }: PageProps<"/admin/[section]">) {
  const section = upcoming[(await params).section];
  if (!section) notFound();

  return (
    <div>
      <h1 className="type-display-md">{section.title}</h1>
      <div className="mt-6 rounded-2xl border border-dashed border-line-strong bg-white/60 p-8 text-center">
        <p className="type-title text-cocoa">Coming next</p>
        <p className="type-body mx-auto mt-2 max-w-[420px] text-cocoa-body">{section.text}</p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/admin">Back to admin home</Link>
        </Button>
      </div>
    </div>
  );
}
