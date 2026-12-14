import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const root = "dist";
async function files(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) result.push(...await files(join(dir, entry.name)));
    else result.push(join(dir, entry.name));
  }
  return result;
}
const flat = await files(root);
const adminHtml = join(root, "admin", "index.html");
if (!flat.includes(adminHtml)) throw new Error("Entry admin privat tidak dibangun.");
if (flat.includes(join(root, "index.html"))) throw new Error("Entry situs publik ikut terbangun ke deployment privat admin.");
const html = await readFile(adminHtml, "utf8");
if (!/noindex/i.test(html)) throw new Error("Entry admin harus noindex.");
const javascript = await Promise.all(flat.filter((file) => file.endsWith(".js")).map((file) => readFile(file, "utf8")));
if (!javascript.some((code) => code.includes("Masuk dengan GitHub") && code.includes("/api/admin/proposal"))) {
  throw new Error("Editor data rujukan privat tidak ditemukan dalam bundle.");
}
if (javascript.some((code) => code.includes("gho_") || code.includes("GITHUB_OAUTH_CLIENT_SECRET="))) {
  throw new Error("Bundle admin memuat pola rahasia/token yang dilarang.");
}
if (javascript.some((code) => code.includes("empal-gentong-h-apud") || code.includes("Nasi Jamblang Ibu Nur"))) {
  throw new Error("Data katalog rujukan ikut dibundel ke halaman admin; gunakan API privat.");
}
console.log("Admin privat: hanya entry /admin/, noindex, tanpa entry situs publik atau pola token yang diperiksa.");
