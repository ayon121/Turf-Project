import SectionHeading from "./SectionHeading";

// Each point is a real rule of the backend, not just marketing text
const features = [
  { icon: "🔒", title: "No double booking", text: "One slot can only be held by one player. The database itself refuses a second booking." },
  { icon: "✅", title: "Owner approval", text: "Owners see every request first, so nobody turns up to a closed or busy ground." },
  { icon: "💳", title: "Verified payments", text: "Every payment is checked with SSLCommerz on our server before a booking counts as paid." },
  { icon: "⏱️", title: "Fair 1-hour rule", text: "An approved booking that is not paid within 1 hour is cancelled, and the slot opens again." },
];

// Section 5: why TurfBook
export default function Features() {
  return (
    <section className="bg-brand-50/60 py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4">
        <SectionHeading label="Why TurfBook" title="Booking you can trust" text="Built so players and owners never argue about a slot again." />
        <div className="grid gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex gap-4 rounded-2xl border border-brand-100 bg-white p-6 transition duration-300 hover:border-brand-300 hover:shadow-md"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl">{feature.icon}</span>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
