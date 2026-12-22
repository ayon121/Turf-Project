import { Router } from "express";
import { checkAuth } from "../../Middlewares/CheckAuth";
import { Role } from "../user/user.interface";
import { PaymentControllers } from "./payment.controller";

export const PaymentRoutes = Router()

// player starts a payment for an approved booking
PaymentRoutes.post("/init/:bookingId", checkAuth(Role.USER), PaymentControllers.initPayment)

// SSLCommerz callbacks: no login (they come from SSLCommerz), so success is validated with the validation API
PaymentRoutes.post("/success", PaymentControllers.paymentSuccess)
PaymentRoutes.post("/fail", PaymentControllers.paymentFail)
PaymentRoutes.post("/cancel", PaymentControllers.paymentCancel)
PaymentRoutes.post("/validate-payment", PaymentControllers.validatePaymentIPN)

PaymentRoutes.get("/my-payments", checkAuth(Role.USER), PaymentControllers.getMyPayments)
PaymentRoutes.get("/", checkAuth(Role.ADMIN), PaymentControllers.getAllPayments)
