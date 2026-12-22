import { Router } from "express";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { validateRequest } from "../../Middlewares/validateRequest";
import { Role } from "../user/user.interface";
import { TurfControllers } from "./turf.controller";
import { createTurfZodSchema, updateTurfZodSchema } from "./turf.validation";

export const TurfRoutes = Router()

// public: anyone can browse turfs
TurfRoutes.get("/", TurfControllers.getAllTurfs)

// turf owner. "/my-turfs" must come before "/:id", or Express would read "my-turfs" as an id
TurfRoutes.get("/my-turfs", checkAuth(Role.TURF_OWNER), TurfControllers.getMyTurfs)
TurfRoutes.get("/my-stats", checkAuth(Role.TURF_OWNER), TurfControllers.getMyTurfStats)
TurfRoutes.post("/", checkAuth(Role.TURF_OWNER), validateRequest(createTurfZodSchema), TurfControllers.createTurf)
TurfRoutes.patch("/:id", checkAuth(Role.TURF_OWNER), validateRequest(updateTurfZodSchema), TurfControllers.updateTurf)

// owner deletes own turf, admin can remove any turf (ownership checked in the service)
TurfRoutes.delete("/:id", checkAuth(Role.TURF_OWNER, Role.ADMIN), TurfControllers.deleteTurf)

TurfRoutes.get("/:id", TurfControllers.getTurfById)
