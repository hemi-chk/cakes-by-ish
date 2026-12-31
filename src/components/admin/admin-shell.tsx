"use client";

import {
  Cake,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  Star,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { CupcakeIcon } from "@/components/brand/cupcake-icon";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { signOut } from "@/modules/auth/client";

type NavItem = { label: string; href: string; icon: LucideIcon | typeof CupcakeIcon; mobile?: boolean; also?: string[] };

// `mobile: true` items sit in the phone's bottom bar; the rest are under "More".
const nav: NavItem[] = [
  { label: "Home", href: "/admin", icon: LayoutDashboard, mobile: true },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList, mobile: true, also: ["/admin/requests"] },
  { label: "Cakes", href: "/admin/cakes", icon: Cake, mobile: true },
  { label: "Reviews", href: "/admin/reviews", icon: Star, mobile: true },
  { label: "Cupcakes", href: "/admin/cupcakes", icon: CupcakeIcon },
  { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/admin") return pathname === "/admin";
  return [item.href, ...(item.also ?? [])].some((href) => pathname === href || pathname.startsWith(`${href}/`));
}

/** Admin layout: top bar, desktop sidebar, phone bottom bar (Ishani mostly uses it on her phone). */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function onSignOut() {
    await signOut();
    router.replace("/admin/sign-in");
    router.refresh();
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-cream">
      {/* TODO(backend): remove once the admin layout checks role === "admin" on the server. */}
      <p className="flex items-center justify-center gap-2 bg-danger-bg px-4 py-2 text-center text-[13px] font-medium text-danger">
        <TriangleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
        Preview: the admin area isn&apos;t protected yet and shows sample data. Changes aren&apos;t saved.
      </p>

      <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/admin" className="type-logo inline-flex min-h-11 items-center text-[22px] whitespace-nowrap text-cocoa">
            Cakes <span className="mx-[0.22em] font-medium text-rose italic">by</span> Ish
            <span className="ml-2.5 rounded-full bg-blush-soft px-2 py-0.5 font-sans text-[11px] font-bold tracking-[0.08em] text-rose-text uppercase not-italic">
              Admin
            </span>
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            <Link href="/" target="_blank" className="inline-flex h-11 items-center gap-2 rounded-[4px] px-3 text-sm font-medium text-cocoa hover:bg-blush-mist">
              View site <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.8} />
            </Link>
            <button type="button" onClick={onSignOut} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[4px] px-3 text-sm font-medium text-cocoa hover:bg-blush-mist">
              <LogOut aria-hidden="true" className="size-4" strokeWidth={1.8} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1240px] flex-1 gap-8 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
        <nav aria-label="Admin" className="hidden w-52 shrink-0 lg:block">
          <ul className="sticky top-24 flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <NavLink item={item} active={isActive(pathname, item)} />
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Phone bottom bar */}
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="grid grid-cols-5">
          {nav
            .filter((i) => i.mobile)
            .map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[12px] font-medium", active ? "text-rose-text" : "text-cocoa-soft")}
                  >
                    <item.icon aria-hidden="true" className="size-6" strokeWidth={active ? 2.1 : 1.7} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          <li>
            <Sheet>
              <SheetTrigger className="flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-[12px] font-medium text-cocoa-soft">
                <Menu aria-hidden="true" className="size-6" strokeWidth={1.7} />
                More
              </SheetTrigger>
              <SheetContent side="right">
                <SheetTitle>More</SheetTitle>
                <SheetDescription className="sr-only">Other admin sections</SheetDescription>
                <ul className="mt-6 flex flex-col gap-1">
                  {nav
                    .filter((i) => !i.mobile)
                    .map((item) => (
                      <li key={item.href}>
                        <SheetClose asChild>
                          <NavLink item={item} active={isActive(pathname, item)} />
                        </SheetClose>
                      </li>
                    ))}
                  <li className="mt-4 border-t border-line pt-4">
                    <Link href="/" target="_blank" className="flex h-12 items-center gap-3 rounded-lg px-3 font-medium text-cocoa hover:bg-blush-mist">
                      <ExternalLink aria-hidden="true" className="size-5" strokeWidth={1.7} /> View site
                    </Link>
                  </li>
                  <li>
                    <button type="button" onClick={onSignOut} className="flex h-12 w-full cursor-pointer items-center gap-3 rounded-lg px-3 font-medium text-cocoa hover:bg-blush-mist">
                      <LogOut aria-hidden="true" className="size-5" strokeWidth={1.7} /> Sign out
                    </button>
                  </li>
                </ul>
              </SheetContent>
            </Sheet>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function NavLink({ item, active, ...props }: { item: NavItem; active: boolean } & Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-12 items-center gap-3 rounded-lg px-3 font-medium transition-colors",
        active ? "bg-blush-soft text-[#6E3540]" : "text-cocoa hover:bg-blush-mist",
      )}
      {...props}
    >
      <item.icon aria-hidden="true" className="size-5" strokeWidth={1.7} />
      {item.label}
    </Link>
  );
}
