import { model, Schema } from "mongoose";
import { IPayment, TransactionStatus } from "./payment.interface";

const PaymentSchema = new Schema<IPayment>(
    {
        booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
        amount: { type: Number, required: true, min: 0 },
        transactionId: { type: String, required: true, unique: true },
        status: { type: String, enum: Object.values(TransactionStatus), default: TransactionStatus.PENDING },
        paidAt: { type: Date },
        gatewayData: { type: Schema.Types.Mixed },
    },
    {
        timestamps: true,
        versionKey: false,
    }
)

// "my payments" and the payments of one booking (used by the cron)
PaymentSchema.index({ user: 1, createdAt: -1 })
PaymentSchema.index({ booking: 1, status: 1 })

export const Payment = model<IPayment>("Payment", PaymentSchema)
