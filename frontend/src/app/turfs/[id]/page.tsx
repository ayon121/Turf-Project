import Link from "next/link";
import { notFound } from "next/navigation";
import { getTurfById } from "@/actions/turf/getTurfById";
import { getSlots } from "@/actions/booking/getSlots";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import TurfImage from "@/components/turf/TurfImage";
import BookSlotForm from "@/components/booking/BookSlotForm";
import SlotDateForm from "@/components/booking/SlotDateForm";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { formatHour, formatPrice, sportLabel } from "@/lib/turf";

export default async function TurfDetailsPage({ params, searchParams }: PageProps<"/turfs/[id]">) {
  const { id } = await params;
  const { date } = await searchParams;
  const turf = await getTurfById(id);
  if (!turf) notFound();

  const user = await getUserInfo();

  // ?date=2026-12-23, or today when missing (the backend picks today)
  const dateParam = typeof date === "string" ? date : undefined;
  const { data, error: slotError } = await getSlots(id, dateParam);
  let day = data;
  // a bad ?date= (in the past, too far ahead): keep the error message, show today instead
  if (!day && dateParam) {
    day = (await getSlots(id)).data;
  }

  const viewer = !user ? "guest" : user.role === "USER" ? "player" : "other";
  // after login, come back to this turf and the same day
  const loginHref = `/login?redirect=${encodeURIComponent(`/turfs/${id}${day ? `?date=${day.date}` : ""}`)}`;

  const ownerName = typeof turf.owner === "object" ? turf.owner.name : undefined;
  const [mainImage, ...otherImages] = turf.images;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <Link href="/turfs" className="text-sm text-brand-700 hover:underline">
        ← Back to turfs
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="flex flex-col gap-3">
            <TurfImage src={mainImage} alt={turf.name} className="h-72 w-full rounded-lg sm:h-96" />
            {otherImages.length > 0 && (
              <div className="grid grid-cols-4 gap-3">
                {otherImages.map((image) => (
                  <TurfImage key={image} src={image} alt={turf.name} className="h-20 w-full rounded-md" />
                ))}
              </div>
            )}
          </div>

          <section className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <span className="self-start rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
              {sportLabel[turf.sportType]}
            </span>
            <h1 className="text-2xl font-bold">{turf.name}</h1>
            <p className="text-sm text-gray-600">
              {turf.address}
              <br />
              {turf.location}
            </p>
            <dl className="grid grid-cols-2 gap-3 border-t pt-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-gray-500">Price</dt>
                <dd className="font-semibold">{formatPrice(turf.pricePerHour)} / hour</dd>
              </div>
              <div>
                <dt className="text-gray-500">Open</dt>
                <dd className="font-semibold">
                  {formatHour(turf.openingHour)} - {formatHour(turf.closingHour)}
                </dd>
              </div>
              {ownerName && (
                <div>
                  <dt className="text-gray-500">Listed by</dt>
                  <dd className="font-semibold">{ownerName}</dd>
                </div>
              )}
            </dl>
            {turf.description && <p className="whitespace-pre-line border-t pt-3 text-sm text-gray-700">{turf.description}</p>}
          </section>
        </div>

        <aside id="book" className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:self-start">
          <h2 className="text-lg font-semibold">Book a slot</h2>
          {slotError && <ErrorMessage message={slotError} />}
          {day && (
            <>
              <SlotDateForm key={day.date} turfId={turf._id} date={day.date} minDate={day.minDate} maxDate={day.maxDate} />
              {/* key: a new date starts with a fresh form (no old selection or message) */}
              <BookSlotForm key={`slots-${day.date}`} turfId={turf._id} day={day} viewer={viewer} loginHref={loginHref} />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
