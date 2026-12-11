# Talivo

Talivo is an early-stage Nigerian marketplace for short-term gigs: people who
need work done post a gig with the task, budget and deadline spelled out, and
people looking for flexible work apply with a short pitch. The whole flow —
application, conversation, delivery and the payment record — lives in the app.

> **Honest status:** Talivo does **not** hold, move or guarantee money yet.
> The default payment provider is a clearly-labelled **mock** (no real money
> moves); real Paystack checkout activates only when `PAYMENTS_ENABLED=true`
> and `PAYSTACK_SECRET_KEY` are set on the Convex deployment. Escrow is not
> offered. Reviews exist but only from real completed jobs — never seeded.
> (The repo folder and npm package are still named `getgeegs` — a legacy
> name from before the Talivo rebrand.)

## Stack

| Layer    | Choice                                                                 |
| -------- | ---------------------------------------------------------------------- |
| Frontend | Next.js 16.5 (App Router, Turbopack, Cache Components), React 19       |
| Language | TypeScript                                                             |
| Styling  | Tailwind CSS 4 (CSS-first design tokens in `src/app/globals.css`)      |
| Backend  | [Convex](https://convex.dev) — database, functions, file-free actions  |
| Auth     | `@convex-dev/auth` (username + password; the username **is** the email) |
| Email    | Resend (optional: waitlist notifications + password-reset mail)        |

## Quick start

Prerequisites: Node 20+ and a Convex account/team.

```bash
npm install
npm run dev:all   # convex dev --start "npm run dev"
```

That runs the Convex dev watcher and the Next.js dev server together. On the
first run the Convex CLI asks you to log in and pick (or create) a project and
deployment, then writes `.env.local` with `CONVEX_DEPLOYMENT`,
`NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL`. Functions and the
schema in `convex/` are pushed to your dev deployment automatically.

To run only the frontend (backend already pushed), use `npm run dev`.

Open <http://localhost:3000>. Sign up at `/signup`, finish onboarding, and you
land in the app at `/app`.

### Scripts

| Script                  | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | Next.js dev server only                                 |
| `npm run dev:all`       | Convex dev watcher + Next.js dev server (recommended)   |
| `npm run convex:dev`    | Convex dev watcher only                                 |
| `npm run convex:deploy` | Deploy Convex functions to the production deployment    |
| `npm run build`         | Production build                                        |
| `npm run start`         | Run the production build                                |
| `npm run lint`          | ESLint                                                  |
| `npm test`              | Vitest: unit tests + convex-test marketplace flow       |

## Environment variables

**Local (`.env.local`, gitignored — written by the Convex CLI):**

- `CONVEX_DEPLOYMENT` — which deployment `convex dev` targets
- `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_CONVEX_SITE_URL` — public Convex URLs
  the browser uses

**On the Convex deployment** (set with `npx convex env set NAME value`):

- `ADMIN_EMAIL` — optional; the account with this email is bootstrapped to admin
- `RESEND_API_KEY` + `WAITLIST_NOTIFY_EMAIL` — enables the "new waitlist
  signup" notification email (`WAITLIST_FROM_EMAIL` optional)
- `RESEND_API_KEY` + `SITE_URL` (+ optional `AUTH_FROM_EMAIL`) — enables
  password-reset emails. Until these are set, both mail flows stay dormant;
  signups and resets still work, they just don't send mail.
- Payments: with no payment env vars set, the **mock provider** is active
  (demo only — `recordMockPayment` stamps payments paid with a mock
  reference). Set `PAYMENTS_ENABLED=true` + `PAYSTACK_SECRET_KEY` to switch
  checkout to Paystack, and register the webhook
  `https://<deployment>.convex.site/paystack/webhook` in the Paystack
  dashboard. Manual off-platform recording (`jobs.markPaymentPaid`) works
  in both modes.

**On Vercel (production):**

- `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_CONVEX_SITE_URL` — the **production**
  deployment URLs (these are inlined at build time)
- `CONVEX_DEPLOY_KEY` — when present, `vercel.json` deploys Convex functions
  as part of the production build (`npx convex deploy --cmd "npm run build"`)

## How the marketplace flow works

1. **Post a gig** (client): title, description, category, skills, location or
   remote, budget in naira (stored as integer kobo), optional deadline.
   Gigs can be drafts, open, closed or filled.
2. **Apply** (worker): a pitch (≥20 chars) and an optional proposed rate.
   One live application per worker per gig; withdrawn ones can be revived.
3. **Review** (client): shortlist, decline, or **accept**. Accepting fills
   the gig, declines everyone else, and atomically creates:
   - a **job** (agreed rate, lifecycle below),
   - a **conversation** between client and worker,
   - a **payment record** starting at `pending`.
4. **Message**: the conversation thread at `/app/messages` (per-party read
   markers, unread counts, deep links from application/job pages).
5. **Deliver**: worker marks the job `in_progress`, then submits work with a
   delivery note (`submitted`); the client confirms completion (`completed`)
   or sends it back with a change request (`in_progress` + note). Either
   party can cancel a job that isn't completed or payment-confirmed.
   Completing a job increments the worker's completed-jobs count.
6. **Get paid**: the client pays the agreed amount — via the mock provider
   (demo), via Paystack checkout when configured, or off-platform by bank
   transfer recorded manually. The worker confirms receipt. The payment row
   tracks `pending → paid → confirmed` plus provider + reference; it is a
   shared trail, and Talivo never holds the money.
7. **Review**: after completion, each party can leave one 1–5★ review of the
   other. Averages on public profiles (`/app/workers`, `/app/workers/[id]`)
   are computed from review rows at read time.

Every state change writes an `auditLogs` row and an in-app notification for
the other party (`/app/notifications`, with unread badges in the sidebar).
Guards (role, ownership, deadline, duplicate application, payment state,
suspension) are enforced in the Convex mutations, never just in the UI.

### Waitlist

The landing-page form calls `waitlist.join`, which normalizes the email,
validates server-side, de-duplicates (re-joining updates the intent and
returns `already_joined`), inserts into the `waitlist` table and schedules a
notification. To honour a removal request:

```bash
npx convex run waitlist:removeByEmail '{"email":"person@example.com"}'
```

(`removeByEmail` is an internal mutation — callable from the CLI/dashboard,
never from the public form.)

### Demo gigs (optional preview data)

`convex/seed.ts` can populate a deployment with eight clearly-labelled
demo gigs (one per category) under a "Talivo Demo Client" account — no fake
applications, ratings or reviews. Seeding is idempotent, and removal is
one command:

```bash
npx convex run seed:seedDemoGigs --prod        # add demo gigs
npx convex run seed:removeDemoData --prod      # remove demo client + gigs
```

Remove demo data before a public launch so real users never apply to
gigs nobody is behind.

### Auth

Accounts are email + password via Convex Auth (`convex/auth.ts`). Sessions
refresh and protected routes redirect through the Next proxy
(`src/proxy.ts`); the root layout wraps the app in
`ConvexAuthNextjsServerProvider` inside a `Suspense` boundary (required by
Cache Components). Password resets use single-use tokens stored only as
SHA-256 hashes, emailed as 30-minute links when Resend is configured.

## Routes

| Area       | Routes                                                                 |
| ---------- | ---------------------------------------------------------------------- |
| Marketing  | `/`, `/contact`, `/privacy`, `/terms`                                  |
| Auth       | `/login`, `/signup`, `/forgot-password`, `/reset-password`             |
| App        | `/app` overview, `/app/onboarding`, `/app/profile`, `/app/settings`    |
| Worker     | `/app/gigs` (feed + detail), `/app/worker/applications`, `/app/worker/jobs` |
| Client     | `/app/client/gigs` (new/edit), `/app/client/applicants`, `/app/client/jobs` |
| Shared     | `/app/messages` (inbox + threads), `/app/notifications`, `/app/workers` (directory + public profiles) |
| Admin      | `/admin` overview, `/users`, `/gigs`, `/jobs`, `/payments`, `/reviews`, `/waitlist` (admins only, audited) |

## Data model (`convex/schema.ts`)

- `waitlist` — early-access signups (`email`, `intent: work | hire`)
- `users`, `workerProfiles`, `clientProfiles` — app accounts and profiles
- `gigs`, `applications` — postings and applications (status + kobo budgets)
- `conversations`, `messages` — per-accepted-application threads
- `jobs`, `payments` — agreed work and its payment record (provider-aware)
- `notifications` — in-app notifications per recipient
- `reviews` — post-completion star ratings, one per party per job
- `passwordResets` — hashed single-use reset tokens
- `auditLogs` — append-only trail of privileged/state-changing actions

Function modules mirror the tables: `convex/gigs.ts`, `applications.ts`,
`messages.ts`, `jobs.ts`, `payments.ts` (+ `paymentCallbacks.ts`, `http.ts`
webhook), `notifications.ts`, `reviews.ts`, `profiles.ts`, `admin.ts`,
`waitlist.ts`, `users.ts`, `onboarding.ts`, `passwordReset.ts`, `notify.ts`,
plus shared helpers in `convex/lib/` (`auth`, `validation`, `categories`,
`notifications`).

## Deployment

- **Frontend:** Vercel. With `CONVEX_DEPLOY_KEY` set in the Vercel project,
  production builds deploy Convex functions first (see `vercel.json`).
- **Backend:** `npm run convex:deploy`, or the Vercel build hook above.
  Make sure the Vercel `NEXT_PUBLIC_CONVEX_*` variables point at the
  **production** Convex deployment, not the dev one.

## Project structure

```
convex/            schema + functions (backend)
src/app/           routes: (site) marketing, (auth), app/*, admin, auth/* handlers
src/components/    sections/ landing, product/ landing previews,
                   app/ in-app UI, auth/ forms, ui/ primitives
src/lib/           content (landing copy/data), format, cn, error helpers
tests/             Vitest unit tests + convex-test marketplace flow
talivo-motion-video/  local marketing-video experiment (gitignored)
```

## Known notes

- `npm run lint` is clean. Production builds are clean. `npm test` runs 22
  tests: format/validation units plus a convex-test integration flow
  (post → apply → accept → deliver → review → mock payment → admin
  suspension). The integration test seeds sessions via a fake auth
  component (`tests/fakeAuth/`) because Argon2 WASM password hashing
  cannot run under convex-test.
- In `next dev` only, Next logs PPR "instant UI" validation errors against
  the root layout (it reads the auth cookie behind a `Suspense` boundary).
  This is dev-mode noise on pre-existing routes; the production build runs
  with zero console errors.
- `npm audit` currently flags a transitive `ws` advisory via the `convex`
  package; upstream fix pending in the Convex release line.
