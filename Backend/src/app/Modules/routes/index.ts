import { Router } from "express"
import { Userrouter } from "../user/user.route"
import { AuthRoutes } from "../auth/auth.route"
import { TurfRoutes } from "../turf/turf.route"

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
]


moduleRoutes.forEach((route) =>{
    router.use(route.path , route.route)
})


