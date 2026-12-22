import { Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { envVars } from "../../Config/env";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { TransactionStatus } from "./payment.interface";
import { PaymentServices } from "./payment.service";

// the frontend pages that show the result to the player
const resultPage = (result: "success" | "fail" | "cancel", transactionId: string) =>
    `${envVars.FRONTEND_URL}/payment/${result}?transactionId=${encodeURIComponent(transactionId)}`

// SSLCommerz posts tran_id + val_id in the body; we also put transactionId in the callback URL
const readTransactionId = (req: Request) => String(req.body?.tran_id || req.query.transactionId || "")

const initPayment = catchAsync(async (req: Request, res: Response) => {
    const result = await PaymentServices.initPaymentService(req.params.bookingId as string, (req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Payment started, redirect the player to paymentUrl",
        data: result,
    })
})

// The browser comes here from SSLCommerz after a successful payment.
// We validate it, then send the browser to the frontend result page (so no catchAsync: always a redirect).
const paymentSuccess = async (req: Request, res: Response) => {
    const transactionId = readTransactionId(req)
    try {
        await PaymentServices.confirmPaymentService(transactionId, String(req.body?.val_id || ""))
        res.redirect(resultPage("success", transactionId))
    } catch {
        res.redirect(resultPage("fail", transactionId))
    }
}

const paymentFail = async (req: Request, res: Response) => {
    const transactionId = readTransactionId(req)
    await PaymentServices.closePaymentService(transactionId, TransactionStatus.FAILED)
    res.redirect(resultPage("fail", transactionId))
}

const paymentCancel = async (req: Request, res: Response) => {
    const transactionId = readTransactionId(req)
    await PaymentServices.closePaymentService(transactionId, TransactionStatus.CANCELLED)
    res.redirect(resultPage("cancel", transactionId))
}

// IPN: SSLCommerz's server calls this directly, even if the player closed the browser.
// It only works when the backend has a public URL (not on localhost).
const validatePaymentIPN = catchAsync(async (req: Request, res: Response) => {
    const payment = await PaymentServices.confirmPaymentService(readTransactionId(req), String(req.body?.val_id || ""))

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Payment validated",
        data: { transactionId: payment.transactionId, status: payment.status },
    })
})

const getMyPayments = catchAsync(async (req: Request, res: Response) => {
    const result = await PaymentServices.getMyPaymentsService((req.user as JwtPayload).userId, req.query as Record<string, string>)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Your payments retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

const getAllPayments = catchAsync(async (req: Request, res: Response) => {
    const result = await PaymentServices.getAllPaymentsService(req.query as Record<string, string>)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "All payments retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

export const PaymentControllers = {
    initPayment,
    paymentSuccess,
    paymentFail,
    paymentCancel,
    validatePaymentIPN,
    getMyPayments,
    getAllPayments,
}
