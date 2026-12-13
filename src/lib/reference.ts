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
    description: item.specialty ?? "Informasi deskripsi belum tersedia.",
    photo: null,
    photoAlt: "",
    photoRights: "",
    archived: false,
    coords: item.coordinates && [item.coordinates.lat, item.coordinates.lng],
    priceMin: minimum,
    priceMax: item.priceMax ?? minimum,
    priceIsStartingAt: false,
    priceIsPerMenu: !!item.notes?.match(/per menu|per item menu/i),
    currency: "IDR",
    hours: item.hours,
    open24h: item.open24h,
    exceptions: {},
    vibes: item.vibes,
    facilities: item.facilities,
    foods: item.specialty ? [item.specialty] : [],
    sources: item.sources.map((source) => source.url),
    notes: item.notes ?? "",
    dataQuality: item.dataQuality ?? "sebagian",
    researchedAt: item.researchedAt,
    lastVerifiedAt: null,
    status: "reference",
  };
}
