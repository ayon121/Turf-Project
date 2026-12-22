import Link from "next/link";

// The page the backend sends the player to after SSLCommerz (success, fail or cancel)
export default function PaymentResult({ title, text, tone }: { title: string; text: string; tone: "success" | "error" }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
          tone === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
        }`}
        aria-hidden
      >
        {tone === "success" ? "✓" : "!"}
      </div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-gray-600">{text}</p>
      <Link href="/dashboard/user/bookings" className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">
        Go to My bookings
      </Link>
    </div>
  );
}
