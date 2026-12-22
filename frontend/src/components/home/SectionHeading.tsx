// Small label + title + text, used at the top of every home page section
export default function SectionHeading({ label, title, text, center = true }: { label: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={`flex flex-col gap-2 ${center ? "mx-auto max-w-2xl items-center text-center" : ""}`}>
      <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">{label}</span>
      <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{title}</h2>
      {text && <p className="text-gray-600">{text}</p>}
    </div>
  );
}
