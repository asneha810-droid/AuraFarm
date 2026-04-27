# AuraFarm

A modern homestay booking web app for India. Curated stays in soulful, nature-immersive destinations — Himalayan cottages, Kerala backwaters, Goan villas, Rajasthani havelis.

## Stack

- **Frontend** (`artifacts/aurafarm`): React 19, Vite 7, Tailwind v4, Framer Motion, wouter, react-day-picker, react-hook-form, Clerk auth
- **API** (`artifacts/api-server`): Express 5, Drizzle ORM, PostgreSQL, Clerk Express, Pino logging, Nodemailer (optional)
- **Shared libraries** (`lib/*`): `@workspace/db` (Drizzle), `@workspace/api-spec` (OpenAPI + orval codegen), `@workspace/api-zod` (zod validators), `@workspace/api-client-react` (TanStack Query hooks)

## Routes

| Path | Page |
|------|------|
| `/` | Hero + featured destinations + destination picker modal |
| `/rooms?destination=<slug>` | Filtered properties list |
| `/property/:id` | Property details + availability picker |
| `/property/:id/book` | Booking form |
| `/booking/:id/confirmation` | Confirmation |
| `/my-bookings` | Auth user's bookings (cancelable) |
| `/about`, `/contact` | Brand pages |
| `/admin` | Stats, properties, bookings, messages (admin only) |
| `/sign-in`, `/sign-up` | Clerk routes |

## Auth

Clerk is set via `setupClerkWhitelabelAuth`. Admin access is granted to email addresses listed in the `ADMIN_EMAILS` env var on the API server (comma-separated, lowercase). Without it, no one is admin and the admin panel returns "not authorized."

## Email

Booking confirmations are sent via Nodemailer when these env vars are set on the API server: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_SECURE`. Without them, emails are logged but not sent — the booking flow still succeeds.

## Database

Postgres tables (defined in `lib/db/src/schema/`):

- `destinations` (slug, name, region, description, lat/lng, heroImage)
- `properties` (id, name, location, destinationSlug, pricePerNight, rating, etc.)
- `bookings` (id, propertyId, userId, dates, totalPrice, status)
- `contact_messages` (id, name, email, subject, message, read)

Run `pnpm --filter @workspace/db run push` to apply schema changes.

## Seeding

The API server seeds 8 India destinations and 24 properties on startup if the properties table is empty. Images live in `artifacts/aurafarm/public/images/`.

## OpenAPI / Codegen

Spec lives in `lib/api-spec/openapi.yaml`. Regenerate clients with `pnpm --filter @workspace/api-spec run codegen`.
