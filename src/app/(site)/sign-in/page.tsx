import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthCard } from "@/modules/auth/components/auth-card";
import { GoogleButton, OrDivider } from "@/modules/auth/components/google-button";
import { SignInForm } from "@/modules/auth/components/sign-in-form";
import { getSession, googleEnabled } from "@/modules/auth/server";
import { safeNext } from "@/modules/auth/validation";

// Admin-only sign-in (customers order as guests). Not linked from the site. Moves to /admin/sign-in
// with the admin area.
export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const next = safeNext(typeof params.next === "string" ? params.next : null);
  if (await getSession()) redirect(next);

  const google = await googleEnabled();
  const error = params.error === "google" ? "Google sign-in didn't work. Please try again." : undefined;

  return (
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
  );
}
