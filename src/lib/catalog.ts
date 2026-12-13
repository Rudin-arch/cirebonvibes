import demo from "../data/places.demo.json";
import verified from "../data/places.verified.json";
import reference from "../data/places.reference.json";
import {site,isDemo,isReference} from "../config/public";
import type { Place } from "./schema";
import {referencePlace} from "./reference";
import type {ReferenceCandidate} from "./reference.schema";
import { isOpen } from "./hours";

export type { Place } from "./schema";
// JSON diperiksa saat build agar peramban tidak perlu memuat Zod.
const validatedData: unknown = isDemo ? demo : isReference ? (reference as ReferenceCandidate[]).map(referencePlace) : verified;
function label(group:keyof typeof site.taxonomy,id:string) {
  return site.taxonomy[group].find(t=>t.id===id)?.label ?? id;
}
export const places = (validatedData as Place[]).filter(p=>!p.archived).map(p=>({...p,region:label("regions",p.region),district:label("districts",p.district),category:label("categories",p.category),vibes:p.vibes.map(id=>label("vibes",id)),facilities:p.facilities.map(id=>label("facilities",id))}));
export const regions = site.taxonomy.regions.map(x=>x.label);
export const categories = site.taxonomy.categories.map(x=>x.label);
export const facilities = site.taxonomy.facilities.map(x=>x.label);
export const emptyFilters = {
  query: "",
  region: "",
  district: "",
  category: "",
  vibe: "",
  budget: "",
  facility: "",
  open: false,
};
export type Filters = typeof emptyFilters;
export type View = "grid" | "list" | "map";
const rupiah = new Intl.NumberFormat("id-ID");
export function price(p: Pick<Place, "priceMin" | "priceMax" | "priceIsStartingAt" | "priceIsPerMenu">) {
  if (!p.priceMin && !p.priceMax) return "Harga belum tersedia";
  const amount = p.priceIsStartingAt
    ? `Mulai Rp${rupiah.format(p.priceMin)}`
    : !p.priceMax || p.priceMin === p.priceMax
      ? `Rp${rupiah.format(p.priceMin || p.priceMax)}`
      : `Rp${rupiah.format(p.priceMin)}–${rupiah.format(p.priceMax)}`;
  return p.priceIsPerMenu ? `${amount} per menu` : amount;
}
export function findPlaces(items: Place[], filters: Filters, sort: string, now = new Date()) {
  const words = filters.query.trim().toLocaleLowerCase("id").split(/\s+/);
  const result = items.filter((p) => {
    const text = [
      p.name,
      p.region,
      p.district,
      p.category,
      p.address,
      p.description,
      ...p.foods,
      ...p.vibes,
      ...p.facilities,
    ]
      .join(" ")
      .toLocaleLowerCase("id");
    return (
      words.every((word) => text.includes(word)) &&
      (!filters.region || p.region === filters.region) &&
      (!filters.district || p.district === filters.district) &&
      (!filters.category || p.category === filters.category) &&
      (!filters.vibe || p.vibes.includes(filters.vibe)) &&
      (!filters.facility || p.facilities.includes(filters.facility)) &&
      (!filters.budget || p.priceMin > 0 && p.priceMin <= Number(filters.budget)) &&
      (!filters.open || isOpen(p, now) === true)
    );
  });
  if (sort === "price") return result.sort((a, b) => (a.priceMin || Infinity) - (b.priceMin || Infinity));
  if (sort === "name") return result.sort((a, b) => a.name.localeCompare(b.name, "id"));
  if (sort === "open")
    return result.sort((a, b) => Number(isOpen(b, now)) - Number(isOpen(a, now)));
  return result;
}
