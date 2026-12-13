import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateCatalog, validateSnapshot, type Place } from "../src/lib/schema.ts";
import { referenceCandidate } from "../src/lib/reference.schema.ts";
import { referencePlace } from "../src/lib/reference.ts";
import { z } from "zod";

export function validateProjectData() {
  const read = (name: string) =>
    JSON.parse(readFileSync(resolve(`src/data/places.${name}.json`), "utf8"));
  const demo = read("demo"),
    verified = read("verified");
  const {site}=validateSnapshot({site:JSON.parse(readFileSync("src/config/site.json","utf8")),demo,verified});
  const candidates = z.array(referenceCandidate).parse(read("reference"));
  const references = candidates.map(referencePlace);
  validateCatalog(demo, verified, site.taxonomy, references);
  if (new Set(candidates.map((c) => c.id)).size !== candidates.length) throw new Error("ID rujukan ganda");
  if (site.identity.mode === "reference" && !references.length) throw new Error("Katalog rujukan kosong");
  if (site.identity.mode === "reference" && site.home.featured.some(id=>!references.some(p=>p.id===id))) throw new Error("Unggulan bukan data rujukan");
  for(const asset of [site.identity.logo,site.identity.favicon]) {
    if(asset && !existsSync(resolve("public",asset))) throw new Error(`Aset tidak ditemukan: ${asset}`);
  }
  for (const place of [...demo, ...verified, ...references] as Place[]) {
    if (place.photo && !existsSync(resolve(`public/images/${place.photo.includes(".")?place.photo:place.photo+".webp"}`))) {
      throw new Error(`${place.id}: foto "${place.photo}" tidak ditemukan`);
    }
  }
  return `${demo.length} tempat demo, ${references.length} tempat rujukan, ${verified.length} tempat terverifikasi.`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(validateProjectData());
}
