import SectionHeading from "./SectionHeading";

// The same order the app enforces: book -> owner approves -> pay within 1 hour -> play
const steps = [
  { title: "Find a turf", text: "Search by area or sport and compare prices and opening hours." },
  { title: "Pick a slot", text: "Choose a free 1-hour slot up to 30 days ahead. Taken slots are greyed out." },
  { title: "Owner approves", text: "The turf owner confirms your request. You then have 1 hour to pay." },
  { title: "Pay and play", text: "Pay securely with SSLCommerz. Your slot is locked in, just show up." },
];

// Section 4: the booking flow in 4 steps
export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-20">
      <SectionHeading label="How it works" title="From search to kick-off in 4 steps" />
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="group relative flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 font-bold text-white transition-colors group-hover:bg-accent-400 group-hover:text-brand-950">
              {index + 1}
            </span>
            <h3 className="font-semibold text-gray-900">{step.title}</h3>
            <p className="text-sm text-gray-600">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
