// Success or error banner at the top of a form
export default function FormMessage({ success, message }: { success: boolean; message?: string }) {
  if (!message) return null;

  return (
    <p
      role={success ? "status" : "alert"}
      className={`rounded-md px-3 py-2 text-sm ${success ? "bg-brand-50 text-brand-700" : "bg-red-50 text-red-700"}`}
    >
      {message}
    </p>
  );
}
