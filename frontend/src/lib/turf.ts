import { SportType } from "@/types/turf";

export const sportOptions: { value: SportType; label: string }[] = [
  { value: "FOOTBALL", label: "Football" },
  { value: "CRICKET", label: "Cricket" },
  { value: "BADMINTON", label: "Badminton" },
  { value: "TENNIS", label: "Tennis" },
  { value: "BASKETBALL", label: "Basketball" },
];

export const sportLabel = Object.fromEntries(sportOptions.map((s) => [s.value, s.label])) as Record<SportType, string>;

// Sort options of the public list (the backend allows exactly these)
export const sortOptions = [
  { value: "-createdAt", label: "Newest" },
  { value: "pricePerHour", label: "Price: low to high" },
  { value: "-pricePerHour", label: "Price: high to low" },
  { value: "name", label: "Name A-Z" },
];

// 6 -> "6:00 AM", 13 -> "1:00 PM", 24 -> "12:00 AM" (midnight)
export const formatHour = (hour: number) => {
  const suffix = hour < 12 || hour === 24 ? "AM" : "PM";
  const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelveHour}:00 ${suffix}`;
};

export const formatPrice = (price: number) => `৳${price.toLocaleString("en-US")}`;
