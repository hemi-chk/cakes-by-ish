import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { AuthCard } from "@/modules/auth/components/auth-card";
import { GoogleButton, OrDivider } from "@/modules/auth/components/google-button";
import { SignInForm } from "@/modules/auth/components/sign-in-form";
import { getSession, googleEnabled } from "@/modules/auth/server";
import { safeNext } from "@/modules/auth/validation";

// Admin-only sign-in (customers order as guests). Not linked from the site. Lives outside the admin
// panel layout, so it has no admin menu.
export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function SignInPage({ searchParams }: PageProps<"/admin/sign-in">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? safeNext(params.next) : "/admin";
  if (await getSession()) redirect(next);

  const google = await googleEnabled();
  const error = params.error === "google" ? "Google sign-in didn't work. Please try again." : undefined;

  return (
    <main className="flex flex-1 flex-col bg-cream">
      <div className="flex justify-center pt-8">
        <Logo />
      </div>
      <AuthCard
        eyebrow="Cakes by Ish admin"
        title="Sign in"
        footer="Customers don't need an account. Just order as a guest."
      >
        {google && (
          <>
            <GoogleButton next={next} />
            <OrDivider />
          </>
        )}
        <SignInForm next={next} initialError={error} />
      </AuthCard>
    </main>
  );
}
