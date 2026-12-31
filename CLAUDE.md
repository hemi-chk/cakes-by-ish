# Cakes by Ish — Project Context

Paid client project: a cake ordering website for Cakes by Ish (UK home cake business in Bletchley, Milton Keynes; Instagram: @Cakesby_Ish). Developer: Hemindi. Target: one strong V1, no planned V2.

Visual design lives in `DESIGN_SPEC.md`. If it and this file disagree on visuals, `DESIGN_SPEC.md` wins.

## Build approach (agreed)

Frontend first, then backend. Built step by step: small, reviewable steps, not everything at once.

- Mock data must match the database schema below exactly (TypeScript types mirror the Drizzle tables).
- All page data goes through one data-access layer (`src/lib/data/*`) that returns mock data now and D1 queries later, so pages don't change when the backend lands.
- Forms use Zod schemas from day one, shared with server actions.

## Architecture: modular monolith

One Next.js app, split by feature. Each module in `src/modules/<module>/` owns its tables (`schema.ts`), server logic (`server.ts` / actions), validation (`validation.ts`) and UI (`components/`). Modules talk to each other through their exported functions, never by querying another module's tables directly.

- `src/modules/auth`: Better Auth config (`server.ts`: `getAuth`, `getSession`), browser client (`client.ts`), admin sign-in form. Auth is for the admin only; customers never sign in.
- Later modules: `catalog` (cake types, cakes, cupcakes), `cart`, `orders`, `custom-requests`, `reviews`, `announcements`, `settings`, `notifications`.
- Shared infrastructure: `src/server/db` (`getDb()` per request; `schema.ts` re-exports every module's tables for drizzle-kit). Shared UI stays in `src/components`.
- Migrations: `pnpm db:generate` (drizzle-kit → `drizzle/`), `pnpm db:migrate:local` / `db:migrate:remote` (wrangler). After changing `wrangler.jsonc`, run `pnpm cf-typegen`. Local secrets live in `.dev.vars` (see `.dev.vars.example`).

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router, TypeScript, server actions + route handlers) |
| Hosting | Cloudflare Workers via @opennextjs/cloudflare |
| Database | Cloudflare D1 (SQLite) with Drizzle ORM + drizzle-kit migrations |
| File storage | Cloudflare R2: private bucket for payment slips and custom-request photos; cake images can be public |
| Auth | Better Auth for the admin only (email + password and Google sign-in, public sign-up disabled), Drizzle adapter, role field on user |
| Styling | Tailwind CSS v4 + shadcn/ui, tokens in `src/app/globals.css` |
| Motion | Motion (`motion/react`) |
| Email | Resend |
| Admin app | PWA (manifest + service worker via Serwist + Web Push with VAPID keys) |
| Domain / email | Cloudflare Registrar + Email Routing (cakesbyish.co.uk) |

Workers runtime notes: no Node-only native modules. Hash passwords with Web Crypto (PBKDF2) or bcryptjs, not bcrypt. Access D1/R2 through the Cloudflare bindings (`getCloudflareContext()`). The `web-push` npm package needs Node crypto; use a Web Crypto based implementation. `next/image` optimisation needs Cloudflare Images or a custom loader on Workers.

## Users

- Customer: no account. Orders as a guest and gets a private link to each order (see "Guest ordering").
- Admin: the business owner, the only person who signs in. Manages everything below. Uses the admin area as an installed PWA on her phone.

## Guest ordering (agreed 2026-12-26)

Customers never create an account or sign in.

- Checkout is one form: name, phone, email, delivery/collection, address (delivery only), date needed, notes.
- After the order is placed, a pop-up asks "Save your details for next time?". Yes stores name, phone, email and address in the customer's own browser (localStorage) to prefill the next checkout. Nothing extra is stored on the server.
- Every order and custom request gets a private link (`/order/<token>`, `/custom/<token>`) with a random, unguessable token. The link is shown after placing the order and emailed to the customer. That page replaces "My Orders": status, bank details, slip upload, and for custom requests the quote with Accept / Decline / WhatsApp.
- The cart lives in the browser (localStorage), not in the database. The server re-checks every price and quantity when the order is placed.

## Features (V1)

### Public / customer

- Landing page: announcement banner (top), featured cakes with prices, ratings & reviews with a "Leave a review" form, services info, Order Now.
- Reviews: anyone can submit one (name, 1–5 stars, text). New reviews are hidden until the admin approves them. Protected from spam with Cloudflare Turnstile.
- Cakes: browse by cake type (`/cakes`, `/cakes/[type]`), cake detail page.
- Cake add-ons when adding a cake to cart:
  - Message on the cake (text, with character limit, see config).
  - Matching cupcakes: choose one or more cupcake types, each with a – / + stepper.
- Cupcakes section: order cupcakes on their own (same cupcake types and prices).
- Cart → Checkout (guest form, see "Guest ordering"). Creates an order in `pending_payment` and shows its private order page.
- Payment: no online payment. Customer pays a deposit by bank transfer (bank details shown from settings) and uploads the slip (PDF or image).
- Custom request, for a cake or for cupcakes: choose cake or cupcakes, upload reference photo(s) + size/servings (cake) or number of cupcakes, flavour, filling, theme/colours, date needed, allergy notes, description. `/custom-cakes`, with `?type=cupcakes` (or the `/custom-cupcakes` shortcut) opening with cupcakes picked.
  - Admin quotes a price → customer gets an email with the request's private link → Accept & continue (becomes payable order), Chat on WhatsApp (wa.me link pre-filled with request reference), or Decline.
- Order page (private link): status, bank details, slip upload. Replaces "My Orders".

### Admin

- Orders tab with two sub-tabs:
  - Standard orders: cake message and cupcake add-ons per item, customer details, slip preview, tap-to-call / WhatsApp, status updates.
  - Custom orders: custom requests with photos and details; enter quoted price + optional note.
- Cake types: CRUD, display order.
- Cakes: CRUD under a cake type: name, description, price, images, available toggle.
- Cupcake types: CRUD: name, description, price per cupcake, image, available toggle.
- Announcements: message, optional link, start date, end date, active toggle. Shown in the landing banner while active and within dates.
- Reviews: CRUD (real customer feedback only), approve/hide.
- Settings: WhatsApp number, bank details, deposit percentage.
- PWA: installable, push notifications for new order, new custom request, slip uploaded.

### Emails (Resend)

- Customer: order received (with the order's private link), custom request received and quoted (with its link), order status changed. These emails are how customers get back to their order, so they are needed from the first release.
- Admin: new order, new custom request, slip uploaded (in addition to push).

## Business rules

Keep in `src/config/business.ts` so they are easy to change.

- Cupcakes: minimum 3, maximum 50. Default: min 3 per type selected, max 50 total per order line. Not yet confirmed by client; keep configurable.
- Server must validate all quantity limits and prices; never trust client totals.
- Store price at time of order (`unit_price` on order items) so later price changes don't alter old orders.
- Currency: GBP (£). Dates/times: Europe/London.

## Order statuses

- Standard: `pending_payment` → `slip_uploaded` → `confirmed` → `in_progress` → `ready` → `completed` (or `cancelled` at any point).
- Custom request: `pending` → `quoted` → `accepted` (creates order in `pending_payment`, then follows standard flow) or `declined` / `cancelled`.

## Data model (Drizzle, D1)

Money is stored as whole pence (integer): 4500 = £45.

- users: id, name, email (unique), email_verified, image, phone, role, created_at, updated_at (admin accounts only; passwords live in Better Auth's `accounts` table, provider "credential"; plus `sessions` and `verifications`)
- cake_types: id, slug (unique), name, description, image_key, display_order
- cakes: id, cake_type_id, slug (unique), name, description, price, image_keys, image_alt, available, featured
- cupcake_types: id, name, description, price, image_key, available
- (no cart tables: the cart lives in the browser)
- orders: id, access_token (unique), customer_name, customer_email, customer_phone, custom_request_id (nullable), total, deposit_amount, status, date_needed, fulfilment (delivery/collection), address, notes, created_at
- order_items: id, order_id, cake_id (nullable), quantity, unit_price, cake_message
- order_item_cupcakes: id, order_item_id, cupcake_type_id, quantity, unit_price
- payment_slips: id, order_id, r2_key, content_type, uploaded_at
- custom_requests: id, access_token (unique), kind (cake/cupcakes), customer_name, customer_email, customer_phone, description, size (cake: size/servings; cupcakes: how many), flavour, filling, theme, date_needed, allergy_notes, status, quoted_price, admin_note, quoted_at, created_at
- custom_request_images: id, custom_request_id, r2_key
- announcements: id, message, link, starts_at, ends_at, active
- reviews: id, customer_name, rating (1–5), text, approved (false until the admin approves), created_at
- settings: key/value (whatsapp_number, bank_details, deposit_percent)
- push_subscriptions: id, user_id (admin), endpoint, keys, created_at

## Security & privacy

- Admin routes and admin server actions check `role === 'admin'` on the server, not just in the UI.
- Order links: `access_token` is at least 128 bits from `crypto.getRandomValues`, never the numeric id. Anyone with the link can see that one order, so pages behind it show only that order.
- Payment slips and custom-request photos are private: serve via a route that checks the order's access token or the admin role.
- Public sign-up is disabled in Better Auth; Google sign-in must not create new users (admin accounts are created by the seed / by hand).
- Validate uploads (type: pdf/jpg/png/webp/heic; size limit).
- Validate all input with Zod.
- UK GDPR: privacy notice page covering account data, order data, payment slips, and retention.

## Seed data

`pnpm db:seed` fills dummy cake types, cakes, cupcake types, reviews, an admin user, and a Halloween announcement ("It's Halloween month 🎃 Order a spooky themed cake!"). Real content replaces this before launch.

## Build phases

1. Foundation: scaffold, Cloudflare/OpenNext config, D1 + Drizzle schema + migrations, seed script, Better Auth (admin only), admin route protection.
2. Public site: landing page with announcement banner, cake types/cakes, cupcakes section, reviews (with submit form), services, privacy page.
3. Cart & checkout: browser cart with cake message + cupcake add-ons, cupcake-only orders, guest checkout with "save details" pop-up, private order page, slip upload to R2, order emails.
4. Custom requests: form with photo upload, quote / accept / decline / WhatsApp flow.
5. Admin: orders (standard + custom), cake types, cakes, cupcake types, announcements, reviews, settings.
6. Notifications: Resend emails, PWA manifest + service worker, Web Push.
7. Launch: real content, domain, email routing, privacy notice review, testing on the client's phone.

## Open items (confirm with client before finalising)

- Logo.
- Cupcake min/max: per type or total.
- Deposit percentage, delivery area/fees, bank details.
- Client's phone (iPhone needs Safari "Add to Home Screen" for push notifications).
- Raised with developer, not yet in spec: admin password reset, order capacity / minimum notice / blocked dates, delivery fee field, balance payment after deposit, allergen info and cancellation policy.
