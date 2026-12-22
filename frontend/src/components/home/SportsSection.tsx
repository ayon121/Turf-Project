import Link from "next/link";
import { SportType } from "@/types/turf";
import { sportOptions } from "@/lib/turf";
import SectionHeading from "./SectionHeading";

const sportIcon: Record<SportType, string> = {
  FOOTBALL: "⚽",
  CRICKET: "🏏",
  BADMINTON: "🏸",
  TENNIS: "🎾",
  BASKETBALL: "🏀",
};

// Section 2: one card per sport, each opens the turf list filtered by that sport
export default function SportsSection() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-20">
      <SectionHeading label="Sports" title="What do you want to play?" text="Pick a sport to see every turf and court for it." />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {sportOptions.map((sport) => (
          <Link
            key={sport.value}
            href={`/turfs?sportType=${sport.value}`}
            className="group flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-3xl transition-transform duration-300 group-hover:scale-110">
              {sportIcon[sport.value]}
            </span>
            <span className="font-semibold text-gray-900 group-hover:text-brand-700">{sport.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
