/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import passport from "passport";
import { Strategy as GoogleStrategy, Profile, VerifyCallback } from "passport-google-oauth20";

import { User } from "../Modules/user/user.model";
import { IsActive } from "../Modules/user/user.interface";
import { Request } from "express";
import { envVars } from "./env";
import { parseGoogleState } from "../utils/googleState";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";

// Returns an error message if the account cannot log in, otherwise null
const getBlockedMessage = (user: { isDelete?: boolean, isActive?: IsActive }) => {
    if (user.isDelete) return "User is deleted"
    if (user.isActive === IsActive.BLOCKED || user.isActive === IsActive.INACTIVE) {
        return `User is ${user.isActive}`
    }
    return null
}

// Email + password login
passport.use(
    new LocalStrategy({
        usernameField: "email",
        passwordField: "password"
    }, async (email: string, password: string, done: any) => {
        try {
            // password has select: false in the model, so ask for it here
            const isUserExist = await User.findOne({ email }).select("+password")
            if (!isUserExist) {
                return done(null, false, { message: "User doesn't exist" })
            }

            const blockedMessage = getBlockedMessage(isUserExist)
            if (blockedMessage) {
                return done(null, false, { message: blockedMessage })
            }

            if (!isUserExist.password) {
                return done(null, false, { message: "You registered with Google. Please use Google login" })
            }

            const isPasswordMatch = await bcrypt.compare(password, isUserExist.password)

            if (!isPasswordMatch) {
                return done(null, false, { message: "Incorrect password" })
            }

            return done(null, isUserExist)

        } catch (error) {
            console.log(error);
            done(error)
        }
    })
)

// Google login + register: find the user by email, or create one on first login.
// passReqToCallback gives us "req", so we can read the role the user picked from the OAuth state.
passport.use(
    new GoogleStrategy(
        {
            clientID: envVars.GOOGLE_CLIENT_ID,
            clientSecret: envVars.GOOGLE_CLIENT_SECRET,
            callbackURL: envVars.GOOGLE_CALLBACK_URL,
            passReqToCallback: true
        }, async (req: Request, accessToken: string, refreshToken: string, profile: Profile, done: VerifyCallback) => {

            try {
                const email = profile.emails?.[0].value;

                if (!email) {
                    return done(null, false, { message: "No email found" })
                }

                // we link Google to an existing account by email, so the email must be proven,
                // otherwise someone could take over an account with an unverified address
                if (!profile._json.email_verified) {
                    return done(null, false, { message: "Google email is not verified" })
                }

                let user = await User.findOne({ email })

                if (user) {
                    const blockedMessage = getBlockedMessage(user)
                    if (blockedMessage) {
                        return done(null, false, { message: blockedMessage })
                    }

                    // user registered with email/password before -> link the Google account too
                    if (!user.auths.some(auth => auth.provider === "google")) {
                        user.auths.push({ provider: "google", providerid: profile.id })
                        await user.save()
                    }
                } else {
                    // new account: USER or TURF_OWNER, as picked on the frontend (never ADMIN)
                    const { role } = parseGoogleState(req.query.state)

                    user = await User.create({
                        email,
                        name: profile.displayName,
                        picture: profile.photos?.[0].value,
                        role,
                        isVerified: true,
                        auths: [
                            {
                                provider: "google",
                                providerid: profile.id
                            }
                        ]
                    })
                }

                return done(null, user)

            } catch (error) {
                console.log("Google Strategy Error", error);
                return done(error)
            }
        }
    )
)

// Google flow (full explanation in auth.route.ts):
// frontend button -> backend /auth/google?role=&redirect= -> Google -> backend /auth/google/callback
// -> find or create user -> one-time code -> frontend /api/auth/google/callback -> backend /auth/google/exchange

passport.serializeUser((user: any, done: (err: any, id?: unknown) => void) => {
    done(null, user._id)
})

passport.deserializeUser(async (id: string, done: any) => {
    try {
        const user = await User.findById(id);
        done(null, user)
    } catch (error) {
        console.log(error);
        done(error)
    }
})
