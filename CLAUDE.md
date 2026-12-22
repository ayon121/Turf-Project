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
| Frontend | Next.js 16.5 (App Router, `src/` dir), React 19, TypeScript, Tailwind CSS v4, axios |
| Backend | Node.js 22, Express 5, TypeScript, ts-node-dev |
| Database | MongoDB with Mongoose 9 |
| Auth | JWT (access + refresh) in httpOnly cookies, passport-local, passport-google-oauth20, bcryptjs |
| Validation | zod 4 |
| Payment | SSLCommerz (sandbox), planned |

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

## Folder structure

```
Backend/
  src/
    server.ts                 # connects DB, starts server, seeds admin, graceful shutdown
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
        auth/                 # login, logout, refresh token, reset password, Google
        user/                 # register, me, admin user management
      utils/
        QueryBuilder.ts       # server-side search, filter, sort, pagination
        jwt.ts, usertoken.ts  # create / verify tokens, assertUserCanLogin
        setcookie.ts          # shared cookie options, set + clear auth cookies
        seedAdmin.ts          # creates the first ADMIN from env
        sendResponse.ts, catchAsync.ts, constants.ts
frontend/
  src/
    app/                      # App Router pages (layout.tsx, page.tsx)
    components/Navbar.tsx
    lib/axios.ts              # shared axios instance, withCredentials: true
```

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
- The first admin is seeded on server start from `ADMIN_EMAIL` / `ADMIN_PASS`.
- `IsActive`: `ACTIVE`, `INACTIVE`, `BLOCKED`. Blocked/deleted users are rejected at login (local + Google), in `checkAuth` and at token refresh.

## Auth flow

1. Login (`POST /auth/login`) or Google callback creates an **access token (1d)** and a **refresh token (30d)**.
2. Both are stored in **httpOnly cookies** (`accesstoken`, `refreshtoken`). JavaScript can't read them, so an XSS attack can't steal them. This is the "where the token is stored and why" answer for the README.
3. Cookie options live in one place (`utils/setcookie.ts`): development uses `secure: false, sameSite: "lax"`; production uses `secure: true, sameSite: "none"` (client and server on different domains). Set and clear must use the same options, or logout won't work.
4. `checkAuth(...roles)` reads the token from the cookie or an `Authorization: Bearer <token>` header, verifies it, loads the user from the DB, rejects blocked users, and checks the **role from the DB** (so a role change applies immediately).
5. On 401 the frontend should call `POST /auth/refresh-token`, then retry; if that fails, send the user to `/login?redirect=<page>`.
6. Google: frontend links to `GET /api/v1/auth/google?redirect=/some-page`. The redirect travels in OAuth `state` and the callback sends the user back to `FRONTEND_URL + redirect` (only same-site paths allowed).
7. CORS: `origin: FRONTEND_URL, credentials: true`. The frontend axios instance uses `withCredentials: true`.

**Production cookie caveat:** with client on Vercel and API on another domain, the cookies are third-party, and some browsers block them. Plan: proxy the API through Next.js rewrites (`/api/*` -> backend) so cookies become first-party. Decide this at deploy time.

## API (base `/api/v1`)

| Method | Route | Access | Notes |
|---|---|---|---|
| POST | `/user/register` | public | body: name, email, password, role?(USER/TURF_OWNER), phone?, address? |
| GET | `/user/me` | any logged in | own profile |
| PATCH | `/user/me` | any logged in | name, phone, address, picture only |
| GET | `/user/all-users` | ADMIN | `?searchTerm=&role=&isActive=&sort=&page=&limit=` |
| PATCH | `/user/:id/role` | ADMIN | `{ role }`, cannot change own role |
| PATCH | `/user/:id/status` | ADMIN | `{ isActive }`, cannot block self |
| POST | `/auth/login` | public | `{ email, password }` |
| POST | `/auth/refresh-token` | cookie | new access token |
| POST | `/auth/logout` | public | clears cookies |
| POST | `/auth/reset-password` | any logged in | `{ oldPassword, newPassword }` |
| GET | `/auth/google` | public | `?redirect=/path` |
| GET | `/auth/google/callback` | Google | sets cookies, redirects to frontend |

List responses include `meta: { page, limit, total, totalPage }`.
Error responses: `{ success: false, message, errorSources: [{ path, message }], err, stack }` (`err`/`stack` only in development).

## Environment variables

`Backend/.env` (copy from `Backend/.env.example`, all are required):
`PORT, DB_URL, NODE_ENV, JWT_SECRET, Jwt_ACCESS_EXPIRES, Jwt_REFRESH_SECRET, Jwt_REFRESH_EXPRIES, BCRYPT_SALT, ADMIN_EMAIL, ADMIN_PASS, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, EXPRESS_SESSION_SECRET, FRONTEND_URL`
(SSLCommerz keys get added with the payment module: store id, store password, sandbox flag.)

`frontend/.env.local` (copy from `frontend/.env.example`): `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1`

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
- [ ] Each role lands on its own dashboard with its own menu and data
- [ ] Dashboards show real DB data incl. a stats overview (counts/totals/chart)
- [x] Admin APIs: view all users, change role, block user (UI pending)

**2. Authentication and JWT**
- [x] Email/password register + login, Google login (backend)
- [x] JWT issued on login, verified by middleware on private APIs
- [x] Role middleware blocks wrong roles even with a valid token
- [ ] Frontend private routes + redirect back to the intended page after login
- [x] Secrets in env vars. [ ] README explains token storage

**3. CRUD**
- [ ] Full CRUD on at least 2 collections (Turf, Booking)
- [ ] Users edit/delete only their own data; server checks ownership
- [ ] Main listing (turfs): server-side search, filter, sort, pagination (QueryBuilder ready)
- [ ] Client + server validation

**4. Booking / checkout flow**
- [ ] Browse -> details page -> book slot -> pay (SSLCommerz sandbox) -> saved to DB
- [ ] Payment verified on the server (SSLCommerz validation API) before the booking is confirmed
- [ ] Status flow by the right role: Pending -> Paid -> Approved -> Completed / Cancelled
- [ ] Business rule on the server: **no double booking** of the same turf + date + hour (unique index + check)
- [ ] Users see booking history with payment status; admin sees all payments

**5. UI, deployment, code**
- [ ] Responsive (mobile/tablet/desktop) with loading, empty and error states
- [ ] Client and server live; reloading a private route does not break
- [ ] Meaningful commit history
- [ ] README: problem, roles, features, tech stack, live links, admin login, one design decision and why

**Bonus ideas (only after the above):** email on booking confirm, image upload, PDF receipt, TanStack Query.

## Planned modules (next work)

- **Turf:** name, location, sportType, pricePerHour, images, openingHour, closingHour, owner (ref User), isDeleted. Owner CRUD own turfs; public list uses QueryBuilder.
- **Booking:** turf, user, date, startHour (one-hour slots), amount, status, paymentStatus. Unique index on `{ turf, date, startHour }` for active bookings to prevent double booking.
- **Payment:** booking, user, amount, transactionId, status, gatewayData. SSLCommerz init -> success/fail/cancel/IPN callbacks -> validate on server -> mark booking Paid.

## Task 2 (videos, after the project)

Two 8-12 minute videos in **Bangla** (code and technical terms in English), screen + voice, facecam encouraged, about one concept from this project:
1. Theory: what it is, why it matters, how it's used here, a real-life analogy.
2. Live coding the same concept, step by step, with common beginner mistakes.

Suggested topic: **JWT + role-based middleware (`checkAuth`)**. Analogy: the token is a stamped entry ticket, `checkAuth` is the gate guard who checks the stamp and which zone the ticket allows.
Submit as unlisted YouTube or open-access Google Drive links.

## Submission

Live client link, live server link, GitHub repo link(s), test login for each role, a one-line topic + roles, and two video links.
