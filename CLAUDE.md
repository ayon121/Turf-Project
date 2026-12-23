# Turf-Project (TurfBook)

Hiring task for **Programming Hero, Web Instructor Trainee**. A full-stack turf/court booking app.
Players book hourly slots, turf owners list turfs and approve bookings, and the admin manages everything.

- **Deadline:** submit by **24 December 2026, 11:59 PM** through https://forms.gle/TJHksQKY38cZ6DxW7
- **Repo:** https://github.com/ayon121/Turf-Project (one repo, two folders: `Backend/` and `frontend/`)
- The task brief says client and server must have **public GitHub repos**. Decide before submission whether to split this repo into two or explain the monorepo in the README.

## Rules (read first)

1. **The owner must be able to explain every line.** In the interview they open the code and ask about any file, function or decision. So:
   - Write simple, readable code. No clever one-liners, no unnecessary abstractions or libraries.
   - Follow the existing patterns (route -> controller -> service -> model). Don't invent new ones.
   - Add a short comment when the *why* is not obvious (security, business rules, ordering). Do not comment what the code plainly says.
   - After a feature, explain what was built and why, so the owner can learn it.
2. **Commit often with meaningful messages.** The brief requires a real commit history, not one big commit. One commit per feature or fix, Conventional Commits style (`feat(booking): ...`, `fix(auth): ...`).
3. **Never commit secrets.** `.env` and `.env.local` stay git-ignored. Only `.env.example` files with placeholder values are committed.
4. **Never push without being asked.** The owner pushes (git credentials on this PC belong to another account).
5. **Every rule is enforced on the server.** Frontend checks are for UX only. Ownership, roles, prices, slot availability and payment status are always checked in the backend.
6. **Validate input on both sides:** zod on the server (`validateRequest`), form validation on the client.
7. **Keep the mandatory checklist below green before adding bonus features.**
8. The frontend uses **Next.js 16**, which has breaking changes. Read `frontend/AGENTS.md` and the docs in `frontend/node_modules/next/dist/docs/` before writing Next.js code.

## Tech stack

| Part | Tech |
|---|---|
| Frontend | Next.js 16.5 (App Router, `src/` dir, server actions, `proxy.ts`), React 19, TypeScript, Tailwind CSS v4, zod 4, jsonwebtoken (decode only) |
| Backend | Node.js 22, Express 5, TypeScript, ts-node-dev |
| Database | MongoDB with Mongoose 9 |
| Auth | JWT (access + refresh) in httpOnly cookies, passport-local, passport-google-oauth20, bcryptjs |
| Validation | zod 4 |
| Payment | SSLCommerz sandbox (init + validation API, plain `fetch`), node-cron for the hourly cleanup |
| PDF | pdfkit (receipt + owner monthly report, built in memory, Helvetica so amounts are written "BDT 1,200") |

## Commands

Backend (`Backend/`):
```
npm run dev     # ts-node-dev on PORT (5000)
npm run build   # tsc -> dist/
npm start       # node dist/server.js
npm run lint
npx tsc --noEmit
```

Frontend (`frontend/`):
```
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

Deploy: `DEPLOY.md` (Render = `Backend/`, Vercel = `frontend/`, every env var, test checklist). Both `package.json` files pin `engines.node >=22`.

## Folder structure

```
Backend/
  src/
    server.ts                 # connects DB, starts server, seeds demo users, graceful shutdown
    app.ts                    # express app: session, passport, json, cookies, cors, routes, 404, error handler
    app/
      Config/env.ts           # loads + validates ALL env vars (server refuses to start if one is missing)
      Config/passport.ts      # local (email/password) and Google strategies
      ErrorHelpers/AppError.ts
      Middlewares/
        CheckAuth.ts          # checkAuth(...roles): verify JWT + role check
        validateRequest.ts    # zod body validation
        globalerrorHandler.ts # one error response shape for the whole API
        notFound.ts
        multer.middleware.ts  # file upload (not used yet)
      Modules/
        routes/index.ts       # mounts every module under /api/v1
        auth/                 # login, logout, refresh token, reset password, Google (+ one-time code exchange)
        user/                 # register, me, admin user management
        turf/                 # owner CRUD (ownership checked in service), public list + details
        booking/              # hourly slots, book, cancel, owner approve/reject/complete, stats, admin list
                              # booking.cron.ts: every hour cancels approved bookings not paid before paymentDeadline
        payment/              # init (player), success/fail/cancel/IPN callbacks, my payments, all payments (admin)
        sslCommerz/           # sslPaymentInit() -> GatewayPageURL, validatePayment(val_id) -> validation API answer
        report/               # PDF receipt, owner monthly PDF (report.pdf.ts = pdfkit drawing), owner insights ($facet aggregation)
      utils/
        QueryBuilder.ts       # server-side search, filter, sort, pagination; where() = server-built conditions for public lists
        jwt.ts, usertoken.ts  # create / verify tokens, assertUserCanLogin
        googleState.ts        # build + check the OAuth state { role, redirect }
        setcookie.ts          # shared cookie options, set + clear auth cookies
        seedUsers.ts          # creates the admin + demo player + demo owner from env (skips existing emails)
        seedTurfs.ts          # 2 extra demo owners + 9 demo turfs (skips a turf that owner already has by name)
        dhakaTime.ts          # today / current hour in Bangladesh time (UTC+6), addDays, isRealDate, hasSlotStarted, isSlotOver
        sendResponse.ts, catchAsync.ts, constants.ts
frontend/
  src/
    proxy.ts                  # runs before every page: refresh expired token, private + role redirects
    actions/                  # SERVER code, one folder per feature (pattern from the owner's Guitar Hall project)
      auth/
        tokenHandlers.ts      # server-only: set/get/delete httpOnly cookies, read user from token
        auth.service.ts       # server-only: loginAndSaveTokens(), authFetch() (adds Bearer token)
        loginUser.ts          # "use server" action: zod -> backend login -> cookies -> redirect by role
        registerUser.ts       # "use server" action: zod -> backend register -> auto login -> redirect
        logoutUser.ts         # "use server" action: delete cookies -> /login
        updateProfile.ts      # "use server" action: PATCH /user/me
        resetPassword.ts      # "use server" action: POST /auth/reset-password (change password)
        setPassword.ts        # "use server" action: POST /auth/set-password (Google-only accounts)
        getUserInfo.ts        # server-only: { userId, email, role } from the token (no backend call)
        getProfile.ts         # server-only: GET /user/me, wrapped in React cache()
      admindashboard/
        getUserStats.ts       # server-only: GET /user/stats
        getAllUsers.ts        # server-only: GET /user/all-users
        updateUserRole.ts, updateUserStatus.ts  # "use server": change role, block / unblock
      turf/
        getTurfs.ts, getTurfById.ts            # server-only, public reads (getTurfById: null -> 404)
        getMyTurfs.ts, getMyTurfStats.ts        # server-only, owner reads (authFetch)
        createTurf.ts, updateTurf.ts, deleteTurf.ts  # "use server" actions (updateTurf.bind(null, id))
        turfForm.helpers.ts   # server-only: read the turf form fields
      booking/
        getSlots.ts           # server-only, public: GET /booking/slots/:turfId?date=
        getMyBookings.ts      # server-only: getBookingList(path) for player / owner / admin lists
        getBookingStats.ts    # server-only: GET /booking/stats (counts per status, per role)
        createBooking.ts, cancelBooking.ts, updateBookingStatus.ts  # "use server" actions
      payment/
        initPayment.ts        # "use server": POST /payment/init/:bookingId, then redirect() to the SSLCommerz page
        getPayments.ts        # server-only: my payments (player), all payments (admin)
      report/
        downloadPdf.ts        # server-only: proxyPdfDownload() = call backend with the token, pass the PDF on
        getOwnerInsights.ts   # server-only: GET /report/owner-insights
    zod/
      zodValidator.ts         # schema -> { success, data } | { success: false, errors: { field: msg } }
      auth.validation.ts      # login, register, profile, password schemas (same rules as backend)
      admin.validation.ts     # role / status change
      turf.validation.ts      # turf form schema (z.coerce numbers, image URLs comma separated, checked in the browser before submit)
      booking.validation.ts   # turfId, date, startHour (z.coerce)
    hooks/useClientValidation.ts  # runs the same zod schema in the browser before the action is sent
    app/
      error.tsx, global-error.tsx, not-found.tsx  # styled error (Try again, retry()) and 404 pages; dashboard/error.tsx keeps the sidebar
      login/, register/       # page.tsx (server) + Form.tsx (client, useActionState) inside <Suspense>
      api/reports/            # receipt/[bookingId]/route.ts, monthly/route.ts (?month=): PDF downloads through the Next server
      api/auth/google/        # route.ts -> backend Google; callback/route.ts swaps the code for tokens, sets cookies
      dashboard/
        layout.tsx            # loads profile on server, renders DashboardShell (sidebar)
        loading.tsx           # fallback skeleton; every page folder has its own loading.tsx shaped like that page
        user/ owner/ admin/   # layout.tsx = RoleGate for that role, page.tsx = overview
        owner/turfs/          # My turfs list, new/, [id]/edit/ (TurfForm)
        user/bookings/        # My bookings (status tabs, Cancel)
        owner/bookings/       # requests on own turfs (Approve / Reject / Mark completed)
        owner/insights/       # sales + orders cards, monthly column charts, by turf / by status bars, monthly PDF form
        admin/bookings/       # all bookings, read only
        user/payments/, admin/payments/  # payment attempts (own / all)
        admin/users/          # search, role + status filters, change role, block / unblock (not on your own row)
      payment/success|fail|cancel/  # result pages the backend redirects to after SSLCommerz
      turfs/                  # public list (filters in the URL, next/form) + [id] details with the slot picker (?date=)
        profile/              # shared by all roles: ProfileForm + SignInMethods (PasswordForm or SetPasswordForm)
    components/
      Navbar.tsx              # server component, sticky, logout = <form action={logoutUser}>; below md a hamburger menu
      NavLink.tsx, MobileMenu.tsx  # client: active link underline (usePathname), menu open/close (closes on navigation)
      Footer.tsx, Logo.tsx    # site footer (root layout) and the brand mark
      home/                   # 7 home sections: Hero (search), Sports, FeaturedTurfs (3 newest + See more), HowItWorks, Features, OwnerCta, FinalCta
      auth/RoleGate.tsx       # server-side role check (second safety net after proxy.ts)
      auth/GoogleButton.tsx   # link to /api/auth/google with the role + redirect
      dashboard/              # DashboardShell (menu per role), StatCard, EmptyState
      turf/                   # TurfCard, TurfFilters, TurfForm, TurfImage, DeleteTurfButton
      booking/                # SlotDateForm, BookSlotForm, BookingItem, BookingStatusTabs, badges, Cancel / PayNow / Owner actions
      payment/                # PaymentItem, PaymentResult
      insights/               # ColumnChart, BarList (plain divs, grow animation, hover tooltip, table view), MonthlyReportForm
      admin/                  # UserFilters, UserRoleForm, UserStatusButton
      skeletons/Skeletons.tsx # Bone + page-shaped placeholders (lists, cards, forms, dashboard shell)
      ui/                     # FormField, SelectField, TextAreaField, FormMessage, ErrorMessage, Pagination, ErrorState, NotFoundState
    lib/config.ts, lib/roles.ts   # BACKEND_BASE_URL, dashboardPath per role, isSafeRedirect
    types/user.ts             # Role, IUser, ITokenUser, ApiResponse, ActionState
    types/turf.ts, lib/turf.ts    # ITurf, PageMeta; sport/sort options, formatHour, formatPrice
    types/booking.ts, lib/booking.ts, lib/bookingQuery.ts  # IBooking, ISlotDay; status labels/colors, formatDate, formatDeadline
    types/payment.ts          # IPayment, TransactionStatus
```

### Frontend pattern

- **New feature = new folder in `src/actions/<feature>/`.** Form mutations are `"use server"` actions with the signature `(prevState: ActionState, formData: FormData) => Promise<ActionState>`, used with `useActionState`. Data reads for server components are plain `server-only` functions that call `authFetch()`.
- **Never put `"use server"` on a helper file** (`tokenHandlers.ts`, `auth.service.ts`, readers). Every export of a `"use server"` file becomes an endpoint the browser can call. `getCookie` would then leak the httpOnly token.
- **`redirect()` must be outside `try/catch`.** It works by throwing.
- **Theme:** colours live in `app/globals.css` `@theme`: `brand-*` (pitch green) and `accent-*` (tennis-ball lime). Use those names, never `green-*`. Fonts: Geist for text, Plus Jakarta Sans (`font-display`, also all h1-h3) for headings and the navbar. Animations: `animate-fade-up`, `animate-fade-in` and hover lifts (`hover:-translate-y-1 hover:shadow-lg`), all switched off by `prefers-reduced-motion`.
- Validation: one zod schema in `src/zod/`, used by `useClientValidation` (browser) and by the action (server). The backend validates a third time.
- Pages that read cookies or fetch need a `<Suspense>` boundary (Cache Components). Each page folder has a `loading.tsx` with a skeleton shaped like that page (same title text, same layout), so navigation shows it at once and nothing jumps when data arrives.
- **Error pages (Next 16):** `error.tsx` gets `{ error, retry }` (`retry` re-fetches; `reset` is the old name). Never show `error.message` (production hides it anyway); `ErrorState` shows only `error.digest` as an error code.
- Don't use `Date.now()` / `Math.random()` in server components (Next.js prerender error).
- Google login: `GoogleButton` links to the route handler `app/api/auth/google/route.ts`. The callback route handler `app/api/auth/google/callback/route.ts` swaps the one-time code for the tokens (see the auth flow).

### Module pattern (backend)

Every feature module in `Modules/<name>/` has:
`<name>.interface.ts` (types/enums), `<name>.model.ts` (mongoose schema), `<name>.validation.ts` (zod),
`<name>.service.ts` (business logic + DB), `<name>.controller.ts` (req/res only, wrapped in `catchAsync`),
`<name>.route.ts` (middleware order: `checkAuth` -> `validateRequest` -> controller).
Register the router in `Modules/routes/index.ts`.

Controllers respond only through `sendResponse(res, { statusCode, success, message, data, meta? })`.
Throw `new AppError(statusCode, message)` for expected errors. The global error handler formats them.

## Roles

| Role | Can |
|---|---|
| `USER` (player) | browse turfs, book and pay for slots, see own bookings and payments, edit own profile |
| `TURF_OWNER` | CRUD own turfs, approve/decline/complete bookings on own turfs, see own stats |
| `ADMIN` | see all users, change roles, block/unblock users, see all bookings and payments |

- Register accepts only `USER` or `TURF_OWNER`. Nobody can sign up as `ADMIN`.
- On server start `seedUsers()` creates one account per role from env (`ADMIN_*`, `DEMO_USER_*`, `DEMO_OWNER_*`) if that email is not in the DB yet. An existing user is not changed, so a new password in `.env` does not apply to it.
- `IsActive`: `ACTIVE`, `INACTIVE`, `BLOCKED`. Blocked/deleted users are rejected at login (local + Google), in `checkAuth` and at token refresh.

## Auth flow (token based, one login page for all 3 roles)

1. The login form calls the `loginUser` server action. The action validates with zod, then the **Next.js server** calls backend `POST /auth/login`.
2. The backend checks the password and returns an **access token (1d)** and a **refresh token (30d)** in the body, plus the user with its **role**.
3. The action stores both tokens in **httpOnly cookies on the frontend domain** (`accesstoken`, `refreshtoken`, `tokenHandlers.ts`). JavaScript can't read them, so an XSS attack can't steal them. They are first-party cookies, so they also work when frontend and backend are on different domains. This is the "where the token is stored and why" answer for the README.
4. The action redirects by role: `USER` -> `/dashboard/user`, `TURF_OWNER` -> `/dashboard/owner`, `ADMIN` -> `/dashboard/admin`. If there is a `?redirect=` page, it goes there instead (only same-site paths, `isSafeRedirect`).
5. **`proxy.ts`** runs before every page:
   - if the access token is expired and a refresh token exists, it calls backend `/auth/refresh-token` and sets the new cookie;
   - `/dashboard/*` without login -> `/login?redirect=<page>`;
   - another role's dashboard -> your own;
   - `/login` or `/register` while logged in -> your dashboard.
   The proxy only *decodes* the JWT (no secret on the frontend). That is an optimistic check.
6. **The real security is the backend.** Server actions and readers call the API through `authFetch()`, which sends `Authorization: Bearer <accesstoken>`. Then `checkAuth(...roles)` verifies the signature, loads the user, rejects blocked users and checks the **role from the DB**.
7. The dashboard layouts double check on the server: `app/dashboard/layout.tsx` calls `getProfile()` (an invalid token -> `/login`) and `RoleGate` checks the role.
8. Logout = the `logoutUser` action deletes both cookies.
9. The backend still sets its own cookies on `/auth/login` and supports cookie auth (Postman etc.). With the server-action design the browser never talks to the backend directly, so CORS barely matters.
10. **Google login / register (players and turf owners only):**
    1. The button links to Next `/api/auth/google?role=USER|TURF_OWNER&redirect=/page`, which redirects to backend `/auth/google`.
    2. The backend puts `{ role, redirect }` in the OAuth `state` (`utils/googleState.ts`). ADMIN is never allowed, so it falls back to USER. Unsafe redirects are dropped.
    3. Google sends the user back to backend `/auth/google/callback`. The passport Google strategy finds the user by email (linking Google to an existing account) or creates one with the role from `state`. Blocked users go to `/login?error=google`.
    4. The backend redirects to Next `/api/auth/google/callback?code=...` with a **random one-time code (60s, in memory)**, never with the tokens. Tokens in a URL would leak into history and logs.
    5. That route handler calls backend `POST /auth/google/exchange` server-to-server, gets the tokens, sets the same httpOnly cookies as normal login, and redirects by role.
    - The login page button creates a Player for a new Google user. The register page button uses the picked role.
    - The Google strategy only accepts emails Google marks `email_verified`, because it links accounts by email.
11. **Sign-in methods (profile page, `SignInMethods.tsx`):**
    - `GET /user/me` returns `hasPassword` (true/false, never the hash) and `auths` (`credentials`, `google`).
    - If the account has a password, the page shows **Change password** (`POST /auth/reset-password`, needs the current password).
    - If the account is Google-only, it shows **Set password** (`POST /auth/set-password`, new + confirm). After that, both login methods work, and `credentials` is added to `auths`.
    - Set password needs a **recent login (10 min)**. With no old password to check, a stolen session cookie alone must not be able to set one. The JWT carries `authTime` (the real login time), and a refreshed access token keeps the original `authTime`. If the login is too old, the backend returns 401 and the form shows "Log in with Google again".
    - No Google linked yet: the "Link Google account" button. A Google login with the same verified email links it automatically.

## API (base `/api/v1`)

| Method | Route | Access | Notes |
|---|---|---|---|
| POST | `/user/register` | public | body: name, email, password, role?(USER/TURF_OWNER), phone?, address? |
| GET | `/user/me` | any logged in | own profile + `hasPassword` |
| PATCH | `/user/me` | any logged in | name, phone, address, picture only |
| GET | `/user/all-users` | ADMIN | `?searchTerm=&role=&isActive=&sort=&page=&limit=` |
| GET | `/user/stats` | ADMIN | `{ total, players, owners, admins, blocked }` (not deleted users) |
| PATCH | `/user/:id/role` | ADMIN | `{ role }`, cannot change own role |
| PATCH | `/user/:id/status` | ADMIN | `{ isActive }`, cannot block self |
| POST | `/auth/login` | public | `{ email, password }` |
| POST | `/auth/refresh-token` | cookie | new access token |
| POST | `/auth/logout` | public | clears cookies |
| POST | `/auth/reset-password` | any logged in | `{ oldPassword, newPassword }` (change password) |
| POST | `/auth/set-password` | any logged in | `{ newPassword, confirmPassword }`, only if no password yet, login in the last 10 min |
| GET | `/auth/google` | public | `?role=USER\|TURF_OWNER&redirect=/path` |
| GET | `/auth/google/callback` | Google | redirects to frontend `/api/auth/google/callback?code=` |
| POST | `/auth/google/exchange` | Next server | `{ code }` -> `{ accesstoken, refreshtoken, user }`, code works once, 60s |
| GET | `/turf` | public | `?searchTerm=&sportType=&minPrice=&maxPrice=&sort=&page=&limit=`, whitelisted params only, deleted turfs hidden |
| GET | `/turf/:id` | public | details + owner name/phone, 404 if deleted |
| GET | `/turf/my-turfs` | TURF_OWNER | own turfs |
| GET | `/turf/my-stats` | TURF_OWNER | `{ total }` |
| POST | `/turf` | TURF_OWNER | owner is taken from the token, never the body |
| PATCH | `/turf/:id` | TURF_OWNER | own turf only (403 otherwise), opening < closing checked with saved values |
| DELETE | `/turf/:id` | TURF_OWNER, ADMIN | soft delete; owner: own turf only, admin: any |
| GET | `/booking/slots/:turfId` | public | `?date=YYYY-MM-DD` (default today) -> `{ date, minDate, maxDate, pricePerHour, slots: [{ startHour, endHour, status: AVAILABLE/BOOKED/PAST }] }` |
| POST | `/booking` | USER | `{ turfId, date, startHour }`; price from the turf, player from the token; 409 if the slot is taken |
| GET | `/booking/my-bookings` | USER | own bookings, `?status=&page=&limit=` |
| PATCH | `/booking/:id/cancel` | USER | own booking, PENDING/APPROVED, unpaid, slot not started |
| GET | `/booking/owner-bookings` | TURF_OWNER | bookings on own turfs, `?status=&page=&limit=` |
| PATCH | `/booking/:id/status` | TURF_OWNER | `{ status }`: PENDING -> APPROVED/REJECTED (before the slot), APPROVED -> COMPLETED (after the slot) |
| GET | `/booking/stats` | any logged in | `{ total, PENDING, APPROVED, REJECTED, CANCELLED, COMPLETED }` for own bookings (admin: all) |
| GET | `/booking` | ADMIN | all bookings, `?status=&page=&limit=` |
| POST | `/payment/init/:bookingId` | USER | own booking, APPROVED, UNPAID, before `paymentDeadline`, slot not started -> `{ paymentUrl, transactionId }` |
| POST | `/payment/success` | SSLCommerz | body `tran_id, val_id`; validated with the validation API, then redirect to frontend `/payment/success` (or `/fail`) |
| POST | `/payment/fail`, `/payment/cancel` | SSLCommerz | marks the PENDING attempt FAILED / CANCELLED, redirect to the frontend page |
| POST | `/payment/validate-payment` | SSLCommerz IPN | same validation as success, safe to run twice; needs a public backend URL |
| GET | `/payment/my-payments` | USER | own payment attempts |
| GET | `/payment` | ADMIN | all payments (`gatewayData` not included) |
| GET | `/report/receipt/:bookingId` | USER, ADMIN | PDF; player: own booking only (else 404), booking must be PAID (else 400) |
| GET | `/report/owner-monthly` | TURF_OWNER | PDF of own bookings with a playing date in `?month=YYYY-MM` (default this month) |
| GET | `/report/owner-insights` | TURF_OWNER | `{ totals, monthly (6 months), byTurf, byStatus, busiestHour }`; sales = PAID bookings only |

List responses include `meta: { page, limit, total, totalPage }`.
Error responses: `{ success: false, message, errorSources: [{ path, message }], err, stack }` (`err`/`stack` only in development).

## Environment variables

`Backend/.env` (copy from `Backend/.env.example`, all are required):
`PORT, DB_URL, NODE_ENV, JWT_SECRET, Jwt_ACCESS_EXPIRES, Jwt_REFRESH_SECRET, Jwt_REFRESH_EXPRIES, BCRYPT_SALT, ADMIN_EMAIL, ADMIN_PASS, DEMO_USER_EMAIL, DEMO_USER_PASS, DEMO_OWNER_EMAIL, DEMO_OWNER_PASS, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, EXPRESS_SESSION_SECRET, FRONTEND_URL, BACKEND_URL, SSL_STORE_ID, SSL_STORE_PASS, SSL_PAYMENT_API, SSL_VALIDATION_API, SSL_IPN_URL`
(SSLCommerz uses the sandbox store for local and production. `BACKEND_URL` builds the success/fail/cancel callback URLs; in production it must be the public Render URL, and so must `SSL_IPN_URL`.)

`frontend/.env.local` (copy from `frontend/.env.example`): `BACKEND_API_URL=http://localhost:5000/api/v1` (server-only, no `NEXT_PUBLIC_`)

**Local DB note:** this PC's hotspot DNS can't resolve the TXT record that `mongodb+srv://` needs (`queryTxt ETIMEOUT`). So `Backend/.env` uses the standard `mongodb://host1,host2,host3/...?replicaSet=atlas-2z090n-shard-0&tls=true&authSource=admin` form. In production either form works.

## Demo accounts (seeded from `Backend/.env` on server start)

| Role | Email | Password | Env vars |
|---|---|---|---|
| ADMIN | admin@turfbook.com | Admin@1234 | `ADMIN_EMAIL` / `ADMIN_PASS` |
| USER | player@turfbook.com | Player@1234 | `DEMO_USER_EMAIL` / `DEMO_USER_PASS` |
| TURF_OWNER | owner@turfbook.com | Owner@1234 | `DEMO_OWNER_EMAIL` / `DEMO_OWNER_PASS` |

Extra demo owners from `seedTurfs.ts` (password = `DEMO_OWNER_PASS`): rahim.owner@turfbook.com, karim.owner@turfbook.com. Together the 3 owners have 9 demo turfs.

(`player@turfbook.test` / `owner@turfbook.test` are older accounts made while testing register.)

Change these before submission and list the real ones in the README (the brief asks for a test login per role).

Note the existing spelling `Jwt_REFRESH_EXPRIES` is intentional (kept from the original code). Don't "fix" it in only one place.

## Gotchas (library versions)

- **zod 4:** use `{ error: "msg" }` (not `invalid_type_error` / `message`), `z.email()`, `z.url()`, `z.enum(MyTsEnum)`. Validation middleware types the schema as `ZodType`.
- **mongoose 9:** the filter type is `QueryFilter<T>` (was `FilterQuery`).
- **Express 5:** `req.params.id` is typed `string | string[]`, so cast with `as string`. `req.query` is read-only.
- **`req.user` type:** passport's `Express.User` type wins, so use `(req.user as JwtPayload).userId`.
- **User password** has `select: false`. Use `.select("+password")` only where you need it (login, reset password).
- **Next.js 16:** `create-next-app` created a `.git` even with `--skip-git`. `next.config.ts` has `cacheComponents`, `reactCompiler`, Turbopack + Tailwind loader enabled. `RootLayout` uses the global `LayoutProps<"/">` type.

## Mandatory requirements checklist (from the brief)

**1. Roles and dashboards**
- [x] 3 roles with different permissions
- [x] Each role lands on its own dashboard with its own menu and data (one login page)
- [x] Dashboards show real DB data incl. a stats overview (users, turfs, booking counts per role)
- [x] Admin APIs + UI: view all users, change role, block user

**2. Authentication and JWT**
- [x] Email/password register + login, Google login/register for player + owner (needs real `GOOGLE_CLIENT_ID/SECRET`)
- [x] JWT issued on login, verified by middleware on private APIs
- [x] Role middleware blocks wrong roles even with a valid token
- [x] Frontend private routes + redirect back to the intended page after login (`proxy.ts` + `?redirect=`)
- [x] Secrets in env vars. [ ] README explains token storage

**3. CRUD**
- [x] Full CRUD on at least 2 collections (Turf; Booking: create, read, status update, cancel)
- [x] Users edit/delete only their own data; server checks ownership (Turf, Booking)
- [x] Main listing (turfs): server-side search, filter, sort, pagination
- [x] Client + server validation

**4. Booking / checkout flow**
- [x] Browse -> details page -> book slot -> owner approves -> pay (SSLCommerz sandbox) -> saved to DB
- [x] Payment verified on the server (SSLCommerz validation API: status, tran_id, amount, currency) before the booking is marked PAID
- [x] Status flow by the right role: Pending -> Approved (owner) -> Paid (player, within 1 hour) -> Completed (owner) / Rejected / Cancelled (player or cron)
- [x] Business rule on the server: **no double booking** of the same turf + date + hour (unique index + check)
- [x] Users see booking history with payment status; admin sees all payments

**5. UI, deployment, code**
- [ ] Responsive (mobile/tablet/desktop) with loading, empty and error states
- [ ] Client and server live; reloading a private route does not break
- [ ] Meaningful commit history
- [ ] README: problem, roles, features, tech stack, live links, admin login, one design decision and why

**Bonus ideas (only after the above):** email on booking confirm, image upload, TanStack Query.
**Bonus done:** PDF receipt (player), monthly bookings PDF + insights page with charts (owner).

## Planned modules (next work)

- **Turf:** done. Hours are whole numbers 0-24 (open 6, close 23 = last slot 22:00-23:00), which the Booking module uses for the hourly slots.
- **Booking:** done. One booking = one hour. `date` is a "YYYY-MM-DD" string in Bangladesh time (`dhakaTime.ts`), so the server's timezone never shifts a day. `owner` and `amount` are copied from the turf at booking time. Partial unique index on `{ turf, date, startHour }` only for PENDING/APPROVED/COMPLETED (`slotHoldingStatuses`), so a rejected or cancelled slot can be booked again; the service also checks first for a friendly 409. Bookings up to 30 days ahead. `paymentStatus` is UNPAID until the payment module; a PAID booking cannot be cancelled online.
  - The owner approves first, then the player pays (owner's choice). Approving sets `paymentDeadline` = now + 60 min. COMPLETED needs PAID.
- **Payment:** done. One Payment document per attempt: booking, user, turf, amount (from the booking), transactionId, status (PENDING/PAID/FAILED/CANCELLED), paidAt, gatewayData (the validation answer as proof). The success redirect is never trusted alone: `confirmPaymentService` calls the validation API with `val_id` and compares tran_id, amount and currency with our record. Success and IPN can both arrive, so confirming is idempotent.
  - **Cron** (`booking.cron.ts`, `0 * * * *`): approved + unpaid + `paymentDeadline` passed -> CANCELLED (slot free again). It skips a booking with a PENDING payment from the last 15 minutes (player is on the SSLCommerz page). The deadline is also checked when a payment starts, so a late player is blocked between two cron runs. On Render's free plan the server sleeps, so the cron only runs while it is awake; the init check still protects the rule.
  - Sandbox test: Net Banking -> City Touch -> Success. Local IPN cannot reach localhost; the success redirect does the validation locally.

## Task 2 (videos, after the project)

Two 8-12 minute videos in **Bangla** (code and technical terms in English), screen + voice, facecam encouraged, about one concept from this project:
1. Theory: what it is, why it matters, how it's used here, a real-life analogy.
2. Live coding the same concept, step by step, with common beginner mistakes.

Suggested topic: **JWT + role-based middleware (`checkAuth`)**. Analogy: the token is a stamped entry ticket, `checkAuth` is the gate guard who checks the stamp and which zone the ticket allows.
Submit as unlisted YouTube or open-access Google Drive links.

## Submission

Live client link, live server link, GitHub repo link(s), test login for each role, a one-line topic + roles, and two video links.
