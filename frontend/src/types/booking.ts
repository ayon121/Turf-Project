// Same values as the backend (Backend/src/app/Modules/booking/booking.interface.ts)
export type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "COMPLETED";
export type PaymentStatus = "UNPAID" | "PAID";

// One hour of a turf on one day, decided by the backend
export interface ISlot {
  startHour: number;
  endHour: number;
  status: "AVAILABLE" | "BOOKED" | "PAST";
}

// GET /booking/slots/:turfId?date=
export interface ISlotDay {
  date: string;    // "2026-12-23"
  minDate: string; // today in Bangladesh
  maxDate: string; // last day that can be booked
  pricePerHour: number;
  slots: ISlot[];
}

export interface IBooking {
  _id: string;
  turf: { _id: string; name: string; location: string; address: string; images: string[] };
  user: string | { _id: string; name: string; email: string; phone?: string };
  owner: string | { _id: string; name: string; email: string };
  date: string;
  startHour: number;
  endHour: number;
  amount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentDeadline?: string; // set when the owner approves: pay before this time
  createdAt: string;
}

// GET /booking/stats -> { total, PENDING, APPROVED, ... }
export type IBookingStats = { total: number } & Record<BookingStatus, number>;
