import type { Place } from "./schema";
import type { ReferenceCandidate } from "./reference.schema";

const districtUnknown = {
  "Kota Cirebon": "Kota belum tercatat",
  "Kabupaten Cirebon": "Kabupaten belum tercatat",
} as const;

export function referencePlace(item: ReferenceCandidate): Place {
  const minimum = item.priceMin ?? 0;
  return {
    id: item.id,
    name: item.name,
    region: item.region,
    district: item.district === "Tengahtani" ? "Tengah Tani" : item.district ?? districtUnknown[item.region],
    category: item.category === "Kuliner Khas" ? "Kuliner Tradisional" : item.category,
    address: item.address,
    description: item.specialty,
    photo: null,
    photoAlt: "",
    photoRights: "",
    archived: false,
    coords: item.coordinates,
    priceMin: minimum,
    priceMax: item.priceMax ?? minimum,
    priceIsStartingAt: item.priceMin !== null && item.priceMax === null,
    currency: "IDR",
    hours: item.hours,
    exceptions: {},
    vibes: item.vibes,
    facilities: item.facilities,
    foods: [item.specialty],
    sources: item.sources.map((source) => source.url),
    researchedAt: item.researchedAt,
    lastVerifiedAt: null,
    status: "reference",
  };
}
