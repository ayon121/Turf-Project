import cors from "cors";
import cookie from "cookie-parser";
import express, { Request, Response } from "express";
import { router } from "./app/Modules/routes";

import { GlobalErrorHandler } from "./app/Middlewares/globalerrorHandler";
import notFound from "./app/Middlewares/notFound";
import passport from "passport";
import expressSession from "express-session"

import "./app/Config/passport"
import { envVars } from "./app/Config/env";


const app = express()

app.use(expressSession({
    secret: envVars.EXPRESS_SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}))
app.use(passport.initialize())
app.use(passport.session())
app.use(express.json())
// SSLCommerz posts its callbacks as an HTML form (x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }))
app.use(cookie())
// credentials: true lets the browser send the httpOnly JWT cookies cross-origin
app.use(cors({
    origin: envVars.FRONTEND_URL,
    credentials: true
}))


app.use("/api/v1/", router)


app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        message: "Welcome to Turf Booking System Backend"
    })
})


// no route matched -> 404
app.use(notFound)

// error handler has 4 params (err, req, res, next) and must be the last middleware
app.use(GlobalErrorHandler)

export default app