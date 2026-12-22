// Placeholder cards while the turfs load (also gives the page its <Suspense> boundary)
export default function TurfsLoading() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-8 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-72 animate-pulse rounded-lg bg-gray-200" />
      ))}
    </div>
  );
}
