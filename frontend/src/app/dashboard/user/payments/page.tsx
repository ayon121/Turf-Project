import { getMyPayments } from "@/actions/payment/getPayments";
import EmptyState from "@/components/dashboard/EmptyState";
import PaymentItem from "@/components/payment/PaymentItem";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";
import { readBookingQuery } from "@/lib/bookingQuery";

const basePath = "/dashboard/user/payments";

// The player's own payment attempts (the backend reads the player from the token)
export default async function MyPaymentsPage({ searchParams }: PageProps<"/dashboard/user/payments">) {
  const query = readBookingQuery(await searchParams);
  const { data: payments, meta, error } = await getMyPayments(query);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">My payments</h1>
        <p className="text-sm text-gray-600">Every payment you started, paid or not.</p>
      </div>

      {error && <ErrorMessage message={error} />}
      {!error && payments.length === 0 && (
        <EmptyState title="No payments yet" text="When the owner approves a booking, pay for it from My bookings." />
      )}

      <ul className="flex flex-col gap-3">
        {payments.map((payment) => (
          <PaymentItem key={payment._id} payment={payment} />
        ))}
      </ul>

      {meta && <Pagination meta={meta} query={query} basePath={basePath} />}
    </div>
  );
}
