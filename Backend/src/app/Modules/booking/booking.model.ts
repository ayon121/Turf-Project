import { model, Schema } from "mongoose";
import { BookingStatus, IBooking, PaymentStatus, slotHoldingStatuses } from "./booking.interface";

const BookingSchema = new Schema<IBooking>(
    {
        turf: { type: Schema.Types.ObjectId, ref: "Turf", required: true },
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
        date: { type: String, required: true },
        startHour: { type: Number, required: true, min: 0, max: 23 },
        endHour: { type: Number, required: true, min: 1, max: 24 },
        amount: { type: Number, required: true, min: 0 },
        status: { type: String, enum: Object.values(BookingStatus), default: BookingStatus.PENDING },
        paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.UNPAID },
        paymentDeadline: { type: Date },
    },
    {
        timestamps: true,
        versionKey: false,
    }
)

// No double booking, enforced by MongoDB itself:
// only one slot-holding booking per turf + date + hour.
// The service checks first to give a nice message; this index catches two requests at the same moment.
// Rejected / cancelled bookings are not in the index, so that slot can be booked again.
BookingSchema.index(
    { turf: 1, date: 1, startHour: 1 },
    { unique: true, partialFilterExpression: { status: { $in: slotHoldingStatuses } } }
)

// "my bookings" and the owner's booking list
BookingSchema.index({ user: 1, createdAt: -1 })
BookingSchema.index({ owner: 1, status: 1 })
// the hourly cron looks for approved, unpaid bookings past their deadline
BookingSchema.index({ status: 1, paymentStatus: 1, paymentDeadline: 1 })

export const Booking = model<IBooking>("Booking", BookingSchema)
