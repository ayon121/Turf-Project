<div align="center">

# ⚽ TurfBook

**Book a turf or court by the hour. Owners approve, players pay online, everyone sees it live.**

A full-stack turf and court booking platform with three roles: players, turf owners and an admin.

[![Live site](https://img.shields.io/badge/Live_site-turf--project--one.vercel.app-057744?style=for-the-badge&logo=vercel&logoColor=white)](https://turf-project-one.vercel.app)
[![Live API](https://img.shields.io/badge/Live_API-onrender.com-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://turf-project-4uvt.onrender.com)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![SSLCommerz](https://img.shields.io/badge/SSLCommerz-sandbox-2E5BFF?style=flat-square)

</div>

---

## Table of contents

- [Live links](#-live-links)
- [Demo accounts](#-demo-accounts)
- [Project overview](#-project-overview)
- [Roles and permissions](#-roles-and-permissions)
- [Features](#-features)
- [Booking and payment flow](#-booking-and-payment-flow)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [Authentication: where the token is stored and why](#-authentication-where-the-token-is-stored-and-why)
- [Design decision: no double booking](#-design-decision-no-double-booking)
- [Security](#-security)
- [API reference](#-api-reference)
- [Project structure](#-project-structure)
- [Run it locally](#-run-it-locally)
- [Deployment](#-deployment)

---

## 🔗 Live links

| | Link |
|---|---|
| **Frontend** (Vercel) | https://turf-project-one.vercel.app |
| **Backend** (Render) | https://turf-project-4uvt.onrender.com |
| **API base URL** | https://turf-project-4uvt.onrender.com/api/v1 |
| **Source code** | https://github.com/ayon121/Turf-Project (`frontend/` + `Backend/`) |

> [!NOTE]
> The backend runs on Render's free plan, which sleeps after 15 minutes without traffic.
> The first request after that can take up to a minute while the server wakes up. After that it is fast.

## 🔑 Demo accounts

All three roles log in from the same page: **[/login](https://turf-project-one.vercel.app/login)**. Each one lands on its own dashboard.

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@turfbook.com` | `Admin@1234` |
| **Player** | `player@turfbook.com` | `Player@1234` |
| **Turf owner** | `owner@turfbook.com` | `Owner@1234` |

**Test payment (SSLCommerz sandbox, no real money):** on the payment page choose **Net Banking → City Touch → Success**.

---

## 📖 Project overview

### The problem

Booking a football turf or a badminton court in Dhaka usually means calling the owner, asking which hours are free, and paying cash on arrival. Owners keep bookings in a notebook or a chat, so slots get double booked, players don't show up, and nobody has a clear record of earnings.

### The solution

TurfBook puts the whole process online:

1. **Players** browse turfs, see the free hourly slots for any day in the next 30 days, and request a slot.
2. **Turf owners** approve or reject each request.
3. The player **pays online within one hour** of approval (SSLCommerz). Unpaid approvals are cancelled automatically, so the slot opens up again.
4. After the game the owner marks the booking **completed**. Owners see their sales and bookings on an insights dashboard and can download a monthly PDF report.
5. The **admin** manages users (roles, blocking) and sees every booking and payment.

---

## 👥 Roles and permissions

| Role | What they can do |
|---|---|
| **Player** (`USER`) | Browse and search turfs · book hourly slots · cancel unpaid bookings · pay online · see booking history and payments · download PDF receipts · edit profile |
| **Turf owner** (`TURF_OWNER`) | Create, edit and delete own turfs · approve / reject / complete bookings on own turfs · insights dashboard with charts · monthly bookings PDF |
| **Admin** (`ADMIN`) | See all users with search and filters · change a user's role · block / unblock users · see all bookings and all payments · download any receipt |

- Anyone can sign up as a **player** or a **turf owner**. Nobody can sign up as an admin.
- Every permission is checked **on the server**. The frontend hides buttons for a better experience, but a valid token with the wrong role still gets `403 Forbidden` from the API.

---

## ✨ Features

### For players
- 🔍 **Turf search** with server-side search (name or area), sport filter, price range, sorting and pagination. Filters live in the URL, so a search can be shared or bookmarked.
- 📅 **Hourly slot picker** for any day up to 30 days ahead. Each slot shows as available, booked or past.
- 💳 **Online payment** through SSLCommerz (sandbox), with a 1-hour payment window after the owner approves.
- 📋 **My bookings** with status tabs (pending, approved, completed, rejected, cancelled) and the payment status of each booking.
- 🧾 **PDF receipt** for every paid booking: turf, date and time, amount, transaction ID and payment method.
- 💰 **My payments**: every payment attempt with its result.

### For turf owners
- 🏟️ **Turf management**: create, edit and delete turfs (name, description, sport, area, address, price per hour, opening hours, photo URLs).
- ✅ **Booking requests**: approve or reject before the slot starts, mark as completed after the game.
- 📊 **Insights dashboard**: total sales, orders, this month vs last month, average order value, sales and bookings per month (animated column charts), sales per turf and bookings per status (bar lists), busiest time slot. Every chart has a hover tooltip and a table view.
- 📄 **Monthly report PDF**: every booking played in a chosen month, with totals and revenue.

### For the admin
- 👤 **User management**: search by name or email, filter by role and status, change roles, block and unblock (never your own account).
- 📈 **Overview stats**: total users, players, owners, admins, blocked users, and booking counts per status.
- 🗂️ **All bookings and all payments** across the platform.

### Platform
- 🔐 **Email/password and Google login** (players and owners), one login page for all roles, redirect back to the page you wanted after login.
- 🔄 **Automatic token refresh**: an expired access token is renewed silently with the refresh token.
- ⏰ **Hourly cleanup job** (node-cron): approved bookings that were not paid in time are cancelled, freeing the slot.
- 📱 **Responsive design** from 320 px phones to desktop, with a mobile menu.
- ⚡ **Loading skeletons** shaped like each page, **empty states** for every list, and styled **error and 404 pages**.
- 🎨 Custom theme (pitch green and tennis-ball lime), light animations that switch off with `prefers-reduced-motion`.
- ✔️ **Validation on both sides**: the same zod schemas run in the browser and in the Next.js server action, and the backend validates again with its own zod schemas.

---

## 🔁 Booking and payment flow

```mermaid
flowchart LR
    A[Player picks a free slot] --> B[PENDING]
    B -->|Owner approves| C[APPROVED<br/>pay within 1 hour]
    B -->|Owner rejects| R[REJECTED]
    B -->|Player cancels| X[CANCELLED]
    C -->|Player pays, server verifies| P[PAID]
    C -->|No payment in 1 hour, cron| X
    C -->|Player cancels| X
    P -->|Owner, after the game| D[COMPLETED]
```

**How a payment is confirmed:**

1. The player clicks **Pay now**. The server checks the booking is theirs, approved, unpaid, before the deadline and before the slot starts.
2. The server creates a payment record and asks SSLCommerz for a payment page. The amount always comes from the database, never from the browser.
3. After paying, SSLCommerz sends the player back to the backend. **The backend does not trust that redirect alone.** It calls the SSLCommerz validation API with the `val_id` and checks the status, transaction ID, amount and currency against its own record.
4. Only then is the booking marked **PAID**. SSLCommerz can also call the backend directly (IPN), so confirming is idempotent: running it twice is safe.

---

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (App Router, server components, server actions, `proxy.ts`), React 19, TypeScript, Tailwind CSS v4, zod 4 |
| **Backend** | Node.js 22, Express 5, TypeScript |
| **Database** | MongoDB Atlas with Mongoose 9 |
| **Authentication** | JWT (access + refresh tokens), httpOnly cookies, Passport (local + Google OAuth 2.0), bcryptjs |
| **Validation** | zod 4 on the client, in server actions and on the API |
| **Payments** | SSLCommerz sandbox (payment init + validation API) |
| **Scheduled jobs** | node-cron (hourly cancel of unpaid approvals) |
| **PDF** | pdfkit (receipts and monthly reports, generated in memory) |
| **Hosting** | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## 🏗 Architecture

```mermaid
flowchart LR
    U[Browser] -->|pages, forms| N[Next.js server<br/>Vercel]
    N -->|Bearer token| E[Express API<br/>Render]
    E --> M[(MongoDB Atlas)]
    E <-->|init + validate| S[SSLCommerz]
    E <-->|OAuth| G[Google]
    S -->|redirect / IPN| E
```

- The browser **never calls the backend directly**. Pages, server actions and PDF downloads all go through the Next.js server, which adds the token and calls the API.
- The backend follows one pattern per feature module: **route → controller → service → model**, with `interface` and zod `validation` files next to them.
- Every API response has the same shape: `{ success, message, data, meta? }`. Errors are formatted by one global error handler.

---

## 🔐 Authentication: where the token is stored and why

1. On login, the Next.js server calls the backend, which returns an **access token (1 day)** and a **refresh token (30 days)**.
2. The Next.js server stores both in **httpOnly cookies on the frontend's own domain**.
3. For every request that needs a login, the Next.js server reads the cookie and sends `Authorization: Bearer <token>` to the API.

**Why httpOnly cookies?**

- **Safe from XSS.** JavaScript in the browser cannot read an httpOnly cookie, so even an injected script cannot steal the token. A token in `localStorage` can be read by any script on the page.
- **Works across domains.** The cookie belongs to the frontend's domain (Vercel), so it is a first-party cookie. It keeps working even though the API is on another domain (Render), and is not blocked as a third-party cookie.
- **Survives a reload.** The cookie is sent with every page request, so reloading a private page keeps you logged in. `proxy.ts` refreshes an expired access token before the page renders.

**Layers of protection:**

| Layer | What it checks |
|---|---|
| `proxy.ts` (Next.js) | Logged in? Right role for this dashboard? Otherwise redirect. It only *decodes* the token, so it is a convenience check. |
| `RoleGate` (dashboard layouts) | Checks the role again on the server before rendering. |
| `checkAuth(...roles)` (Express) | **The real check.** It verifies the JWT signature, loads the user from the database, rejects blocked or deleted users and checks the role from the database. |

**Google login** never puts tokens in a URL. The backend redirects with a **one-time code** (valid 60 seconds, usable once), and the Next.js server swaps it for the tokens server to server.

---

## 💡 Design decision: no double booking

**The decision:** the rule "one turf, one date, one hour, one booking" is enforced by the **database**, not only by the code.

**How:**

- The `Booking` collection has a **partial unique index** on `{ turf, date, startHour }`. It only applies to bookings that hold a slot (`PENDING`, `APPROVED`, `COMPLETED`).
- The booking service also checks first, so a normal clash gets a friendly `409 This slot is already booked` message.

**Why:**

- A check in code alone has a race condition. Two players clicking **Book** on the same slot at the same moment can both pass the "is it free?" check before either booking is saved. The unique index makes MongoDB reject the second insert, so a double booking is impossible however many requests arrive at once.
- The index is **partial** on purpose. A rejected or cancelled booking no longer holds its slot, so someone else can book that hour again without the old record getting in the way.
- Dates are stored as `"YYYY-MM-DD"` strings in **Bangladesh time**, so the server's own time zone can never move a booking to the wrong day.

### Other decisions

- **Owner approves before the player pays.** The owner can turn down a request (maintenance, a private event) before any money moves, so no refund is ever needed. The 1-hour payment window and the hourly cron stop an approved slot from being held forever.
- **Price comes from the server.** The booking amount is copied from the turf when the booking is made, and the payment amount comes from the booking. The browser never sends a price.
- **Soft delete for turfs.** A deleted turf is hidden from lists but kept in the database, so old bookings, receipts and reports still show its name.

---

## 🛡 Security

- Passwords hashed with **bcrypt**; the password field is never returned by the API.
- **Role checks on every private route** (`checkAuth`), with the role read from the database, not only from the token.
- **Ownership checks** in the service layer: an owner can only edit their own turfs and handle bookings on their own turfs; a player can only see and cancel their own bookings.
- **Blocked users** are rejected at login (email and Google), on every request and at token refresh.
- **Input validation** with zod on every write route; list queries accept only whitelisted filter fields.
- **Payments verified server to server** with the SSLCommerz validation API before a booking is marked paid.
- **Safe redirects only**: the `?redirect=` after login must be a same-site path.
- Secrets only in **environment variables**; the server refuses to start if one is missing.
- Error pages never show error messages to users, only an error code that matches the server logs.

---

## 📡 API reference

Base URL: `https://turf-project-4uvt.onrender.com/api/v1`

<details>
<summary><b>Auth and users</b></summary>

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/user/register` | public | Sign up as player or turf owner |
| POST | `/auth/login` | public | Email + password login |
| POST | `/auth/refresh-token` | refresh token | New access token |
| POST | `/auth/logout` | public | Clear cookies |
| POST | `/auth/reset-password` | logged in | Change password |
| POST | `/auth/set-password` | logged in | Add a password to a Google-only account |
| GET | `/auth/google` | public | Start Google login |
| POST | `/auth/google/exchange` | Next.js server | Swap the one-time code for tokens |
| GET / PATCH | `/user/me` | logged in | Own profile |
| GET | `/user/all-users` | admin | Users with search, filters, pagination |
| GET | `/user/stats` | admin | User counts |
| PATCH | `/user/:id/role` | admin | Change role |
| PATCH | `/user/:id/status` | admin | Block / unblock |

</details>

<details>
<summary><b>Turfs</b></summary>

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/turf` | public | List with `searchTerm`, `sportType`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |
| GET | `/turf/:id` | public | Turf details |
| GET | `/turf/my-turfs` | owner | Own turfs |
| POST | `/turf` | owner | Create a turf |
| PATCH | `/turf/:id` | owner | Edit own turf |
| DELETE | `/turf/:id` | owner, admin | Soft delete |

</details>

<details>
<summary><b>Bookings</b></summary>

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/booking/slots/:turfId?date=` | public | Hourly slots for a day |
| POST | `/booking` | player | Book a slot (`409` if taken) |
| GET | `/booking/my-bookings` | player | Own bookings |
| PATCH | `/booking/:id/cancel` | player | Cancel own unpaid booking |
| GET | `/booking/owner-bookings` | owner | Bookings on own turfs |
| PATCH | `/booking/:id/status` | owner | Approve / reject / complete |
| GET | `/booking/stats` | logged in | Counts per status |
| GET | `/booking` | admin | All bookings |

</details>

<details>
<summary><b>Payments and reports</b></summary>

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/payment/init/:bookingId` | player | Start an SSLCommerz payment |
| POST | `/payment/success` · `/fail` · `/cancel` | SSLCommerz | Payment result callbacks |
| POST | `/payment/validate-payment` | SSLCommerz IPN | Server-to-server confirmation |
| GET | `/payment/my-payments` | player | Own payment attempts |
| GET | `/payment` | admin | All payments |
| GET | `/report/receipt/:bookingId` | player, admin | PDF receipt (paid bookings only) |
| GET | `/report/owner-monthly?month=YYYY-MM` | owner | Monthly bookings PDF |
| GET | `/report/owner-insights` | owner | Sales and booking statistics |

</details>

List responses include `meta: { page, limit, total, totalPage }`.

---

## 📁 Project structure

The repository holds both apps:

```
Turf-Project/
├── Backend/                    Express + MongoDB API
│   └── src/
│       ├── server.ts           DB connection, cron start, demo seed, graceful shutdown
│       ├── app.ts              middleware, routes, 404, global error handler
│       └── app/
│           ├── Config/         env validation, Passport strategies
│           ├── Middlewares/    checkAuth, validateRequest, error handler
│           ├── Modules/        auth · user · turf · booking · payment · sslCommerz · report
│           │                   (each: interface, model, validation, service, controller, route)
│           └── utils/          JWT, cookies, QueryBuilder, Dhaka time, seeding
│
├── frontend/                   Next.js 16 app
│   └── src/
│       ├── proxy.ts            token refresh + private / role redirects
│       ├── actions/            server actions and server-only data readers, one folder per feature
│       ├── app/                pages: home, turfs, login, register, dashboard (user / owner / admin), payment
│       ├── components/         UI, booking, turf, insights charts, skeletons
│       ├── zod/                validation schemas shared by browser and server
│       └── lib/, types/        config, helpers, TypeScript types
│
├── DEPLOY.md                   step-by-step Render + Vercel deployment
└── README.md
```

---

## 💻 Run it locally

**Requirements:** Node.js 22+, a MongoDB database (local or Atlas), an SSLCommerz sandbox store. Google login is optional.

**1. Clone**

```bash
git clone https://github.com/ayon121/Turf-Project.git
cd Turf-Project
```

**2. Backend** (runs on http://localhost:5000)

```bash
cd Backend
npm install
cp .env.example .env      # then fill in your own values
npm run dev
```

On first start the server creates the three demo accounts from `.env` and 9 demo turfs.

**3. Frontend** (runs on http://localhost:3000)

```bash
cd frontend
npm install
cp .env.example .env.local   # BACKEND_API_URL=http://localhost:5000/api/v1
npm run dev
```

**Scripts**

| | Backend | Frontend |
|---|---|---|
| Development | `npm run dev` | `npm run dev` |
| Production build | `npm run build` then `npm start` | `npm run build` then `npm start` |
| Lint | `npm run lint` | `npm run lint` |

**Environment variables**

- `Backend/.env`: database URL, JWT secrets and lifetimes, bcrypt salt rounds, demo account logins, Google OAuth keys, session secret, frontend and backend URLs, SSLCommerz store and API URLs. See [`Backend/.env.example`](Backend/.env.example).
- `frontend/.env.local`: only `BACKEND_API_URL`. It has no `NEXT_PUBLIC_` prefix because only the Next.js server talks to the API.

---

## 🚀 Deployment

| Part | Host | Root directory |
|---|---|---|
| Frontend | Vercel | `frontend` |
| Backend | Render (web service) | `Backend` |
| Database | MongoDB Atlas | – |

The full guide, with every production environment variable, the Google OAuth setup and a live test checklist, is in **[DEPLOY.md](DEPLOY.md)**.

---

<div align="center">

Built by **[Ayon Saha](https://github.com/ayon121)** for the Programming Hero Web Instructor Trainee task.

</div>
