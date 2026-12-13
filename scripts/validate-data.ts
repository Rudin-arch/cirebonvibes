import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateSnapshot, type Place } from "../src/lib/schema.ts";

export function validateProjectData() {
  const read = (name: string) =>
    JSON.parse(readFileSync(resolve(`src/data/places.${name}.json`), "utf8"));
  const demo = read("demo"),
    verified = read("verified");
  const {site}=validateSnapshot({site:JSON.parse(readFileSync("src/config/site.json","utf8")),demo,verified});
  for(const asset of [site.identity.logo,site.identity.favicon]) {
    if(asset && !existsSync(resolve("public",asset))) throw new Error(`Aset tidak ditemukan: ${asset}`);
  }
  for (const place of [...demo, ...verified] as Place[]) {
    if (place.photo && !existsSync(resolve(`public/images/${place.photo.includes(".")?place.photo:place.photo+".webp"}`))) {
      throw new Error(`${place.id}: foto "${place.photo}" tidak ditemukan`);
    }
  }
  return `${demo.length} tempat demo, ${verified.length} tempat terverifikasi.`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(validateProjectData());
}
