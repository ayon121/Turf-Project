import type { Metadata } from "next";
import PaymentResult from "@/components/payment/PaymentResult";

export const metadata: Metadata = { title: "Payment successful - TurfBook" };

// The backend only sends the player here after the SSLCommerz validation API confirmed the payment
export default function PaymentSuccessPage() {
  return <PaymentResult tone="success" title="Payment successful" text="Your booking is paid and confirmed. See you on the turf!" />;
}
