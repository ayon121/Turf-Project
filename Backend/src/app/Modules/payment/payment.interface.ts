import { Types } from "mongoose"

// One payment attempt. A booking can have several (e.g. the first one was cancelled).
// PENDING   -> player was sent to SSLCommerz
// PAID      -> SSLCommerz validation API confirmed it
// FAILED / CANCELLED -> the player failed or cancelled on the SSLCommerz page
export enum TransactionStatus {
    PENDING = "PENDING",
    PAID = "PAID",
    FAILED = "FAILED",
    CANCELLED = "CANCELLED",
}

export interface IPayment {
    _id?: Types.ObjectId
    booking: Types.ObjectId,
    user: Types.ObjectId,
    turf: Types.ObjectId,
    amount: number,           // copied from the booking, never from the request
    transactionId: string,    // our id, sent to SSLCommerz as tran_id
    status: TransactionStatus,
    paidAt?: Date,
    gatewayData?: unknown,    // the validation API answer, kept as proof
}
