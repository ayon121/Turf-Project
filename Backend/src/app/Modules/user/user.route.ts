import { Router } from "express";
import { UserControllers } from "./user.controller";
import { validateRequest } from "../../Middlewares/validateRequest";
import {
    createUserZodSchema,
    updateProfileZodSchema,
    updateRoleZodSchema,
    updateStatusZodSchema,
} from "./user.validation";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { Role } from "./user.interface";

export const Userrouter = Router()

// Order matters: checkAuth first (who are you?), then validateRequest (is the body valid?)

// public
Userrouter.post("/register", validateRequest(createUserZodSchema), UserControllers.createUser)

// any logged-in user
Userrouter.get("/me", checkAuth(...Object.values(Role)), UserControllers.getMe)
Userrouter.patch("/me", checkAuth(...Object.values(Role)), validateRequest(updateProfileZodSchema), UserControllers.updateMyProfile)

// admin only
Userrouter.get("/all-users", checkAuth(Role.ADMIN), UserControllers.getAllUser)
Userrouter.get("/stats", checkAuth(Role.ADMIN), UserControllers.getUserStats)
Userrouter.patch("/:id/role", checkAuth(Role.ADMIN), validateRequest(updateRoleZodSchema), UserControllers.updateUserRole)
Userrouter.patch("/:id/status", checkAuth(Role.ADMIN), validateRequest(updateStatusZodSchema), UserControllers.updateUserStatus)
