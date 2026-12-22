// Gray "placeholder" shapes shown while a page loads on the server.
// They have the same layout as the real page, so the page does not jump when the data arrives
// and the site feels fast: something useful is on screen at once.

// one gray pulsing block
export function Bone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
}

// wrapper for every loading screen: tells screen readers that the page is loading
export function LoadingArea({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Loading...</span>
      {children}
    </div>
  );
}

// The title is known before the data, so it shows as real text right away
export function PageHeading({ title, text }: { title?: string; text?: string }) {
  return (
    <div className="flex flex-col gap-2">
      {title ? <h1 className="text-2xl font-bold">{title}</h1> : <Bone className="h-8 w-56" />}
      {text ? <p className="text-sm text-gray-600">{text}</p> : <Bone className="h-4 w-72 max-w-full" />}
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-2 rounded-lg border bg-white p-4 shadow-sm">
          <Bone className="h-4 w-24" />
          <Bone className="h-7 w-12" />
          <Bone className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

// status tabs: All | Pending | Approved ...
export function TabsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-2 overflow-hidden">
      {Array.from({ length: count }, (_, index) => (
        <Bone key={index} className="h-8 w-20 shrink-0 rounded-full" />
      ))}
    </div>
  );
}

// the search / filter bar above a list
export function FiltersSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <div className="grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
      {Array.from({ length: fields }, (_, index) => (
        <Bone key={index} className={`h-10 ${index === 0 ? "lg:col-span-2" : ""}`} />
      ))}
    </div>
  );
}

// rows like BookingItem / PaymentItem / the My turfs list
export function ListSkeleton({ rows = 4, withImage = false, withActions = false }: { rows?: number; withImage?: boolean; withActions?: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 sm:flex-row sm:items-center">
          {withImage && <Bone className="h-20 w-full sm:w-28" />}
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex gap-2">
              <Bone className="h-5 w-40" />
              <Bone className="h-5 w-16 rounded-full" />
            </div>
            <Bone className="h-4 w-64 max-w-full" />
            <Bone className="h-3 w-32" />
          </div>
          {withActions && (
            <div className="flex gap-2">
              <Bone className="h-8 w-20" />
              <Bone className="h-8 w-16" />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

// label + input pairs, then a button
export function FormSkeleton({ fields = 6, className = "max-w-2xl" }: { fields?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-4 rounded-lg border bg-white p-5 ${className}`}>
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="flex flex-col gap-1">
          <Bone className="h-4 w-28" />
          <Bone className="h-10 w-full" />
        </div>
      ))}
      <Bone className="h-10 w-32" />
    </div>
  );
}

// same shape as TurfCard
export function TurfGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <Bone className="h-48 w-full rounded-none" />
          <div className="flex flex-col gap-2 p-4">
            <div className="flex justify-between gap-2">
              <Bone className="h-5 w-36" />
              <Bone className="h-5 w-16 rounded-full" />
            </div>
            <Bone className="h-4 w-24" />
            <div className="flex justify-between pt-2">
              <Bone className="h-4 w-20" />
              <Bone className="h-3 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Sidebar + content, while the dashboard layout loads the profile (first visit / reload)
export function DashboardShellSkeleton() {
  return (
    <LoadingArea className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      <div className="flex flex-col gap-3 md:w-56 md:shrink-0">
        <Bone className="h-[68px] w-full rounded-lg" />
        <div className="flex gap-2 md:flex-col">
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} className="h-9 w-24 md:w-full" />
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <PageHeading />
        <StatCardsSkeleton />
        <ListSkeleton rows={3} />
      </div>
    </LoadingArea>
  );
}

// login / register form while useSearchParams gets ready
export function AuthFormSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <LoadingArea className="flex flex-col gap-4">
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="flex flex-col gap-1">
          <Bone className="h-4 w-20" />
          <Bone className="h-10 w-full" />
        </div>
      ))}
      <Bone className="h-10 w-full" />
      <Bone className="h-10 w-full" />
    </LoadingArea>
  );
}
