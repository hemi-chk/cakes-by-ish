import { z } from "zod";

// Form rules shared by the browser forms and Better Auth's server checks.

export const passwordRules = { min: 8, max: 128 };

const email = z.email("Enter a valid email address").trim().toLowerCase();

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export type SignInInput = z.infer<typeof signInSchema>;

/**
 * Where to send someone after signing in: the `next` path they came from, if it's a page on this site.
 * Anything else (another site, `//evil.com`) falls back to the homepage.
 */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
