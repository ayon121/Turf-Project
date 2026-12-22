// Same values as the backend (Backend/src/app/Modules/payment/payment.interface.ts)
export type TransactionStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED";

export interface IPayment {
  _id: string;
  transactionId: string;
  amount: number;
  status: TransactionStatus;
  paidAt?: string;
  createdAt: string;
  turf: { _id: string; name: string; location: string };
  booking: { _id: string; date: string; startHour: number; endHour: number; status: string };
  user: { _id: string; name: string; email: string };
}
