import { formatDate } from "@/lib/booking";
import { formatHour, formatPrice } from "@/lib/turf";
import { IPayment, TransactionStatus } from "@/types/payment";

const statusStyle: Record<TransactionStatus, string> = {
  PENDING: "bg-yellow-50 text-yellow-800",
  PAID: "bg-brand-50 text-brand-700",
  FAILED: "bg-red-50 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

// One payment attempt. showPlayer: the admin sees who paid.
export default function PaymentItem({ payment, showPlayer }: { payment: IPayment; showPlayer?: boolean }) {
  return (
    <li className="flex flex-col gap-1 rounded-xl border border-gray-200 bg-white p-3 transition duration-200 hover:border-brand-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{payment.turf?.name}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[payment.status]}`}>{payment.status.toLowerCase()}</span>
        </div>
        {payment.booking && (
          <p className="text-sm text-gray-600">
            {formatDate(payment.booking.date)} · {formatHour(payment.booking.startHour)} - {formatHour(payment.booking.endHour)}
          </p>
        )}
        {showPlayer && payment.user && (
          <p className="text-sm text-gray-600">
            Player: {payment.user.name} · {payment.user.email}
          </p>
        )}
        <p className="break-all text-xs text-gray-400">Transaction: {payment.transactionId}</p>
      </div>
      <p className="text-lg font-bold">{formatPrice(payment.amount)}</p>
    </li>
  );
}
