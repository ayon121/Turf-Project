// Same values as the backend (Backend/src/app/Modules/turf/turf.interface.ts)
export type SportType = "FOOTBALL" | "CRICKET" | "BADMINTON" | "TENNIS" | "BASKETBALL";

export interface ITurf {
  _id: string;
  name: string;
  description?: string;
  location: string;
  address: string;
  sportType: SportType;
  pricePerHour: number;
  openingHour: number;
  closingHour: number;
  images: string[];
  // populated with the owner's name in lists/details, a plain id in "my turfs"
  owner: string | { _id: string; name: string; phone?: string };
  createdAt: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}
