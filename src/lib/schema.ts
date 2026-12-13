import { z } from "zod";

import config from "../config/site.json" with {type:"json"};
import reference from "../data/places.reference.json" with {type:"json"};
import {referencePlace} from "./reference.ts";
import type {ReferenceCandidate} from "./reference.schema.ts";
import {siteSchema,type Site} from "../config/site.schema.ts";
const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const clock = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const intervals = z.array(
  z.tuple([clock, clock]).refine(([a, b]) => a !== b, "Batas interval tidak boleh sama"),
);
const source = z.url({ protocol: /^https$/ }).refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return !url.username && !url.password;
}, "URL tidak boleh memuat kredensial");
export const place = z
  .strictObject({
    id: slug,
    name: text,
    category: text,
    region: text,
    district: text,
    address: text.nullable(),
    description: text,
    photo: z.string().regex(/^[a-z0-9-]+(?:\.(?:webp|jpg|jpeg|png))?$/).nullable(),
    photoAlt: z.string(),
    photoRights: z.string(),
    archived: z.boolean(),
    coords: z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]).nullable(),
    priceMin: z.int().nonnegative(),
    priceMax: z.int().nonnegative(),
    priceIsStartingAt: z.boolean().optional(),
    priceIsPerMenu: z.boolean().optional(),
    currency: z.literal("IDR"),
    hours: z.record(z.string().regex(/^[0-6]$/), intervals),
    open24h: z.boolean().optional(),
    exceptions: z.record(z.iso.date(), intervals),
    vibes: z.array(text),
    facilities: z.array(text),
    foods: z.array(text),
    sources: z.array(source),
    researchedAt: z.iso.date().optional(),
    notes: z.string().optional(),
    dataQuality: z.enum(["lengkap","sebagian","minimal"]).optional(),
    lastVerifiedAt: z.iso.date().nullable(),
    status: z.enum(["demo", "reference", "verified"]),
  })
  .refine((p) => p.priceMin <= p.priceMax, "Harga minimum melebihi maksimum")
  .refine(
    (p) => !p.photo || !!(p.photoAlt.trim() && p.photoRights.trim()),
    "Foto memerlukan teks alternatif dan catatan hak pakai",
  )
  .refine(
    (p) =>
      p.status === "verified"
        ? p.sources.length > 0 &&
          p.lastVerifiedAt !== null &&
          p.lastVerifiedAt <= new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" })
        : p.lastVerifiedAt === null && (p.status === "demo" || !!p.researchedAt && p.sources.length > 0),
    "Periksa status, sumber dan tanggal verifikasi",
  );

export type Place = z.infer<typeof place>;
export type MappedPlace = Place & { coords: [number, number] };
export function validateCatalog(demo: unknown, verified: unknown, taxonomy:Site["taxonomy"]=siteSchema.parse(config).taxonomy, references:unknown=[]) {
  const ids = new Set<string>();
  for (const [status, raw] of [
    ["demo", demo],
    ["verified", verified],
    ["reference", references],
  ] as const) {
    for (const item of z.array(place).parse(raw)) {
      if (item.status !== status)
        throw new Error(`${item.id}: salah berkas untuk status ${item.status}`);
      if (ids.has(item.id)) throw new Error(`ID ganda: ${item.id}`);
      if (!taxonomy.districts.some(d=>d.id===item.district && d.region===item.region) ||
        !taxonomy.categories.some(c=>c.id===item.category) ||
        !item.vibes.every(v=>taxonomy.vibes.some(t=>t.id===v)) ||
        !item.facilities.every(v=>taxonomy.facilities.some(t=>t.id===v))) throw new Error(`${item.id}: referensi taksonomi tidak valid`);
      ids.add(item.id);
    }
  }
}
export function validateSnapshot(input:unknown) {
  const result=z.strictObject({site:siteSchema,demo:z.array(place),verified:z.array(place)}).parse(input);
  const references = result.site.identity.mode === "reference"
    ? (reference as ReferenceCandidate[]).map(referencePlace)
    : [];
  validateCatalog(result.demo,result.verified,result.site.taxonomy,references);
  const ids=new Set([...result.demo,...result.verified].map(p=>p.id));
  references.forEach(p=>ids.add(p.id));
  if(result.site.home.featured.some(id=>!ids.has(id))) throw new Error("ID kuliner unggulan tidak ditemukan");
  return result;
}
export type Snapshot=ReturnType<typeof validateSnapshot>;
