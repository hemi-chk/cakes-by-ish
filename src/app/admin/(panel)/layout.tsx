import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Cakes by Ish" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  // TODO(backend): check the session here and redirect to /admin/sign-in?next=<path> unless
  // role === "admin". Every admin server action must check it again too (a layout alone isn't enough).
  return <AdminShell>{children}</AdminShell>;
}
