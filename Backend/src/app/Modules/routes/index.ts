import { Router } from "express"
import { Userrouter } from "../user/user.route"
import { AuthRoutes } from "../auth/auth.route"
import { TurfRoutes } from "../turf/turf.route"
import { BookingRoutes } from "../booking/booking.route"
import { PaymentRoutes } from "../payment/payment.route"

export const router = Router()
const moduleRoutes = [
    {
        path : "/user",
        route : Userrouter
    },
    {
        path : "/auth",
        route : AuthRoutes
    },
    {
        path : "/turf",
        route : TurfRoutes
    },
    {
        path : "/booking",
        route : BookingRoutes
    },
    {
        path : "/payment",
        route : PaymentRoutes
    },
]


moduleRoutes.forEach((route) =>{
    router.use(route.path , route.route)
})


