export default function TurfDetailsLoading() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 lg:grid-cols-3" aria-busy="true">
      <div className="h-96 animate-pulse rounded-lg bg-gray-200 lg:col-span-2" />
      <div className="h-80 animate-pulse rounded-lg bg-gray-200" />
    </div>
  );
}
