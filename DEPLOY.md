# Deploying TurfBook

The backend goes to **Render** (free web service), the frontend to **Vercel**, the database stays on **MongoDB Atlas**.
Both apps live in this one repo, so each host is pointed at its own folder (Root Directory).

Order matters, because each side needs the other's URL:

1. Deploy the backend on Render (with a placeholder `FRONTEND_URL`).
2. Deploy the frontend on Vercel with the Render URL.
3. Put the real Vercel URL into Render's `FRONTEND_URL` and redeploy the backend.
4. Add the Render callback URL in Google Cloud.

Never paste a real secret into this file or any committed file. Real values go only into the Render and Vercel dashboards.

---

## 1. MongoDB Atlas

- **Network Access** -> Add IP Address -> `0.0.0.0/0` (Render's free plan has no fixed IP).
- **Database Access** -> change the database user's password before going live, then use the new one in `DB_URL`.
- On Render the normal `mongodb+srv://...` link works (the DNS problem is only on this PC's hotspot).

## 2. Backend on Render

New -> **Web Service** -> connect the GitHub repo `ayon121/Turf-Project`.

| Setting | Value |
|---|---|
| Root Directory | `Backend` |
| Runtime | Node (version comes from `engines` in `package.json`: 22+) |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/` |
| Instance type | Free |

Why `--include=dev`: with `NODE_ENV=production` set, a plain `npm install` skips devDependencies, and then `tsc` (TypeScript) is missing and the build fails.

### Render environment variables

All are required: the server refuses to start if one is missing (`Config/env.ts`).
Do **not** set `PORT`: Render sets it itself.

| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` (turns on `Secure` + `SameSite=None` cookies) |
| `DB_URL` | Atlas link with the **new** password, database `turf-booking` |
| `JWT_SECRET` | new long random string |
| `Jwt_ACCESS_EXPIRES` | `1d` |
| `Jwt_REFRESH_SECRET` | another new long random string |
| `Jwt_REFRESH_EXPRIES` | `30d` (the spelling is intentional) |
| `BCRYPT_SALT` | `10` |
| `ADMIN_EMAIL`, `ADMIN_PASS` | admin login for the reviewers |
| `DEMO_USER_EMAIL`, `DEMO_USER_PASS` | player login for the reviewers |
| `DEMO_OWNER_EMAIL`, `DEMO_OWNER_PASS` | owner login for the reviewers (also the password of the 2 extra seeded owners) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | same as local |
| `GOOGLE_CALLBACK_URL` | `https://<render-app>.onrender.com/api/v1/auth/google/callback` |
| `EXPRESS_SESSION_SECRET` | new long random string |
| `FRONTEND_URL` | `https://<vercel-app>.vercel.app` (**no** trailing slash, CORS compares it exactly) |
| `BACKEND_URL` | `https://<render-app>.onrender.com` (no trailing slash; SSLCommerz success/fail/cancel URLs are built from it) |
| `SSL_STORE_ID`, `SSL_STORE_PASS` | sandbox store, same as local |
| `SSL_PAYMENT_API` | `https://sandbox.sslcommerz.com/gwprocess/v4/api.php` |
| `SSL_VALIDATION_API` | `https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php` |
| `SSL_IPN_URL` | `https://<render-app>.onrender.com/api/v1/payment/validate-payment` |

A random secret can be made with:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Changing a JWT secret logs everyone out (old tokens stop verifying). That is fine for a fresh deploy.

**Demo accounts:** on start the server creates the admin, player and owner from these variables if the email is not in the database yet. An existing user is **not** changed. So to use new demo passwords on the same database, delete the old demo users first (or change their passwords from the profile page).

Check: open `https://<render-app>.onrender.com/` -> `{"message":"Welcome to Turf Booking System Backend"}`.

## 3. Frontend on Vercel

Add New -> Project -> import `ayon121/Turf-Project`.

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework | Next.js (detected) |
| Build / Install | defaults (`next build`, `npm install`) |
| Node.js version | 22.x or newer (Settings -> Build and Deployment) |

### Vercel environment variable

| Variable | Value |
|---|---|
| `BACKEND_API_URL` | `https://<render-app>.onrender.com/api/v1` |

It has no `NEXT_PUBLIC_` prefix on purpose: only the Next.js server calls the backend, the browser never does.
After changing it, redeploy (env vars are read at build and run time).

## 4. Connect the two

1. Render -> Environment -> set `FRONTEND_URL` to the Vercel URL -> save (Render redeploys).
2. Google Cloud Console -> APIs & Services -> Credentials -> the OAuth client -> **Authorized redirect URIs** -> add
   `https://<render-app>.onrender.com/api/v1/auth/google/callback`.
   Keep the localhost one for development. If the OAuth consent screen is in "Testing", only listed test users can log in; publish it so reviewers can.

## 5. Test the live site

- [ ] Log in as admin, player and owner: each lands on its own dashboard.
- [ ] Reload a private page (e.g. `/dashboard/user/bookings`): it stays, no logout.
- [ ] Open a dashboard page while logged out -> `/login?redirect=...` -> after login you are back on that page.
- [ ] Browse turfs: search, filter, sort, pages.
- [ ] Player books a slot -> owner approves -> player pays (Net Banking -> City Touch -> Success) -> booking is PAID.
- [ ] Player downloads the receipt; owner downloads the monthly PDF and sees Insights.
- [ ] Google login from the login page.
- [ ] Phone width: navbar menu, booking pages.

## Known limits of the free plans

- **Render sleeps after 15 minutes without traffic.** The first request after that takes about a minute while it wakes up. Open the backend URL once before a demo.
- The hourly cron (cancel unpaid approved bookings) only runs while the server is awake. The payment start also checks the deadline, so the rule still holds.
- `express-session` keeps its data in memory (Render logs a `MemoryStore` warning). It is only used during the Google login handshake, which takes seconds, and there is one server process, so this is fine here. Many servers would need a shared store such as `connect-mongo`.
