export default function Spinner({ fullPage = false }: { fullPage?: boolean }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`flex items-center justify-center ${fullPage ? "flex-1 py-24" : "py-8"}`}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-200 border-t-green-700" />
    </div>
  );
}
