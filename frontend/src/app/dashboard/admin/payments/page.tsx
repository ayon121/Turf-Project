import { getAllPayments } from "@/actions/payment/getPayments";
import EmptyState from "@/components/dashboard/EmptyState";
import PaymentItem from "@/components/payment/PaymentItem";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";
import { readBookingQuery } from "@/lib/bookingQuery";

const basePath = "/dashboard/admin/payments";

// Every payment in the system (backend: checkAuth(Role.ADMIN))
export default async function AdminPaymentsPage({ searchParams }: PageProps<"/dashboard/admin/payments">) {
  const query = readBookingQuery(await searchParams);
  const { data: payments, meta, error } = await getAllPayments(query);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="text-sm text-gray-600">All SSLCommerz payments, newest first.</p>
      </div>

      {error && <ErrorMessage message={error} />}
      {!error && payments.length === 0 && <EmptyState title="No payments yet" text="Payments from players will show up here." />}

      <ul className="flex flex-col gap-3">
        {payments.map((payment) => (
          <PaymentItem key={payment._id} payment={payment} showPlayer />
        ))}
      </ul>

      {meta && <Pagination meta={meta} query={query} basePath={basePath} />}
    </div>
  );
}
