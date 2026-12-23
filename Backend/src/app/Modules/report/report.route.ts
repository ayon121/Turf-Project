import { Router } from "express";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { Role } from "../user/user.interface";
import { ReportControllers } from "./report.controller";

export const ReportRoutes = Router()

// PDF receipt of a paid booking: the player (own booking only, checked in the service) or the admin
ReportRoutes.get("/receipt/:bookingId", checkAuth(Role.USER, Role.ADMIN), ReportControllers.downloadReceipt)

// turf owner: PDF of every booking in a month (?month=2026-12) and the insights page data
ReportRoutes.get("/owner-monthly", checkAuth(Role.TURF_OWNER), ReportControllers.downloadMonthlyReport)
ReportRoutes.get("/owner-insights", checkAuth(Role.TURF_OWNER), ReportControllers.getOwnerInsights)
