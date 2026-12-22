import { NextFunction, Request, Response, Router } from "express";
import { AuthControllers } from "./auth.controller";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { Role } from "../user/user.interface";
import passport from "passport";
import { validateRequest } from "../../Middlewares/validateRequest";
import { loginZodSchema, resetPasswordZodSchema } from "./auth.validation";
import { envVars } from "../../Config/env";

const router = Router()

router.post("/login", validateRequest(loginZodSchema), AuthControllers.credentialLogin)
router.post("/refresh-token", AuthControllers.getNewAccessToken)
router.post("/logout", AuthControllers.logout)
router.post("/reset-password", checkAuth(...Object.values(Role)), validateRequest(resetPasswordZodSchema), AuthControllers.resetPassword)

// Step 1: send the user to Google. "redirect" = page to open after login
router.get("/google", (req: Request, res: Response, next: NextFunction) => {
    const redirect = req.query.redirect || "/"
    passport.authenticate("google", { scope: ["profile", "email"], state: redirect as string })(req, res, next)
})

// Step 2: Google sends the user back here -> api/v1/auth/google/callback?state=/booking
router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: `${envVars.FRONTEND_URL}/login?error=google` }),
    AuthControllers.googleCallbackController
)

export const AuthRoutes = router;
