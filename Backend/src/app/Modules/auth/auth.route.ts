import { NextFunction, Request, Response, Router } from "express";
import { AuthControllers } from "./auth.controller";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { Role } from "../user/user.interface";
import passport from "passport";
import { validateRequest } from "../../Middlewares/validateRequest";
import { googleExchangeZodSchema, loginZodSchema, resetPasswordZodSchema, setPasswordZodSchema } from "./auth.validation";
import { createGoogleState } from "../../utils/googleState";
import { envVars } from "../../Config/env";

const router = Router()

router.post("/login", validateRequest(loginZodSchema), AuthControllers.credentialLogin)
router.post("/refresh-token", AuthControllers.getNewAccessToken)
router.post("/logout", AuthControllers.logout)
router.post("/reset-password", checkAuth(...Object.values(Role)), validateRequest(resetPasswordZodSchema), AuthControllers.resetPassword)
// for Google-only accounts that have no password yet (needs a login in the last 10 minutes)
router.post("/set-password", checkAuth(...Object.values(Role)), validateRequest(setPasswordZodSchema), AuthControllers.setPassword)

// ---------- Google login / register (players and turf owners) ----------
// Step 1: frontend button -> /auth/google?role=TURF_OWNER&redirect=/page
//         role + redirect go into the OAuth "state", which Google sends back unchanged
router.get("/google", (req: Request, res: Response, next: NextFunction) => {
    const state = createGoogleState(req.query.role, req.query.redirect)
    passport.authenticate("google", { scope: ["profile", "email"], state })(req, res, next)
})

// Step 2: Google -> here. passport finds or creates the user (Config/passport.ts),
//         then the controller redirects to the frontend with a one-time code
router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: `${envVars.FRONTEND_URL}/login?error=google` }),
    AuthControllers.googleCallbackController
)

// Step 3: the Next.js server swaps the code for the JWTs and stores them in its own cookies
router.post("/google/exchange", validateRequest(googleExchangeZodSchema), AuthControllers.exchangeGoogleCode)

export const AuthRoutes = router;
