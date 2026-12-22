import type { Metadata } from "next";
import PaymentResult from "@/components/payment/PaymentResult";

export const metadata: Metadata = { title: "Payment cancelled - TurfBook" };

export default function PaymentCancelPage() {
  return (
    <PaymentResult
      tone="error"
      title="Payment cancelled"
      text="You cancelled the payment. Your booking is still approved, pay from My bookings before the payment time is over."
    />
  );
}
