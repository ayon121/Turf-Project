import type { Metadata } from "next";
import PaymentResult from "@/components/payment/PaymentResult";

export const metadata: Metadata = { title: "Payment failed - TurfBook" };

export default function PaymentFailPage() {
  return (
    <PaymentResult
      tone="error"
      title="Payment failed"
      text="The payment did not go through and no money was taken. You can try again from My bookings before the payment time is over."
    />
  );
}
