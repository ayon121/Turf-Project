import { Router } from "express";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { validateRequest } from "../../Middlewares/validateRequest";
import { Role } from "../user/user.interface";
import { BookingControllers } from "./booking.controller";
import { createBookingZodSchema, updateBookingStatusZodSchema } from "./booking.validation";

export const BookingRoutes = Router()

// public: which hours of a turf are free on a day. ?date=2026-12-25 (default today)
BookingRoutes.get("/slots/:turfId", BookingControllers.getSlots)

// player
BookingRoutes.post("/", checkAuth(Role.USER), validateRequest(createBookingZodSchema), BookingControllers.createBooking)
BookingRoutes.get("/my-bookings", checkAuth(Role.USER), BookingControllers.getMyBookings)
BookingRoutes.patch("/:id/cancel", checkAuth(Role.USER), BookingControllers.cancelBooking)

// turf owner: requests on own turfs (ownership checked in the service)
BookingRoutes.get("/owner-bookings", checkAuth(Role.TURF_OWNER), BookingControllers.getOwnerBookings)
BookingRoutes.patch("/:id/status", checkAuth(Role.TURF_OWNER), validateRequest(updateBookingStatusZodSchema), BookingControllers.updateBookingStatus)

// dashboard counts, each role sees only its own numbers
BookingRoutes.get("/stats", checkAuth(...Object.values(Role)), BookingControllers.getBookingStats)

// admin: every booking
BookingRoutes.get("/", checkAuth(Role.ADMIN), BookingControllers.getAllBookings)
