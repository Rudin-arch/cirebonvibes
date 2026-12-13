import {test,expect,type Page} from "@playwright/test";
import {readFile} from "node:fs/promises";
import axe from "axe-core";
import {validateSnapshot} from "../../src/lib/schema";
async function nav(p:Page,name:string){
  if((p.viewportSize()?.width??0)<700)await p.getByRole("button",{name:"Buka navigasi"}).click();
  await p.getByRole("navigation",{name:"Navigasi admin"}).getByRole("link",{name,exact:true}).click();
}
test.beforeEach(async({page})=>{await page.route("https://tile.openstreetmap.org/**",r=>r.abort());await page.goto("./admin/");await expect(page.getByRole("heading",{name:"Ringkasan direktori"})).toBeVisible()});
test("ringkasan, pratinjau tema/hero, persistensi, ekspor dan impor",async({page})=>{
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content",/noindex/);
  await nav(page,"Tema");await page.getByLabel("forest",{exact:true}).fill("#284936");await expect(page.locator(".ad-preview")).toHaveCSS("--color-forest","#284936");
  await nav(page,"Beranda");await page.getByLabel("Judul",{exact:true}).fill("Jelajah sore di Cirebon");await expect(page.locator(".ad-preview h3")).toContainText("Jelajah sore");
  await page.reload();await expect(page.getByLabel("Judul",{exact:true})).toHaveValue("Jelajah sore di Cirebon");
  await nav(page,"Ekspor & impor");await expect(page.getByText("site.home",{exact:true})).toBeVisible();
  const download=page.waitForEvent("download");await page.getByRole("button",{name:"Unduh cadangan lengkap"}).click();const path=await(await download).path();const saved=validateSnapshot(JSON.parse(await readFile(path!,"utf8")));expect(saved.site.home.title).toBe("Jelajah sore di Cirebon");
  await expect(page.getByRole("button",{name:"Terapkan ke file lokal"})).toHaveCount(0);
  const input=page.getByLabel("File JSON atau CSV");await input.setInputFiles({name:"rusak.json",mimeType:"application/json",buffer:Buffer.from("{")});await expect(page.getByRole("button",{name:"Konfirmasi impor"})).toHaveCount(0);
  saved.site.home.title="Hasil impor";await input.setInputFiles({name:"cadangan.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(saved))});await page.getByRole("button",{name:"Konfirmasi impor"}).click();await nav(page,"Beranda");await expect(page.getByLabel("Judul",{exact:true})).toHaveValue("Hasil impor");
});
test("tambah, validasi, arsip dan ekspor tempat",async({page})=>{
  await page.getByRole("button",{name:"Tambah tempat"}).click();await page.getByRole("button",{name:"Simpan tempat ke draft"}).click();await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("ID permanen").fill("contoh-baru");await page.getByLabel("Nama tempat",{exact:true}).fill("Kedai Baru");await page.getByLabel("Deskripsi tempat").fill("Tempat uji lokal.");
  await page.getByLabel("Status data").selectOption("verified");await page.getByRole("button",{name:"Simpan tempat ke draft"}).click();await expect(page.getByRole("alert")).toContainText("verifikasi");
  await page.getByLabel("Status data").selectOption("demo");await page.getByRole("button",{name:"Simpan tempat ke draft"}).click();await page.getByLabel("Cari tempat").fill("contoh-baru");const row=page.getByRole("row").filter({hasText:"Kedai Baru"});
  await row.getByRole("button",{name:"Ubah"}).click();await expect(page.getByLabel("ID permanen")).toBeDisabled();await page.getByRole("button",{name:"Batal",exact:true}).click();
  page.once("dialog",d=>d.accept());await row.getByRole("button",{name:"Arsipkan"}).click();await expect(row).toContainText("Diarsipkan");
  await nav(page,"Ekspor & impor");const next=page.waitForEvent("download");await page.getByRole("button",{name:"Unduh cadangan lengkap"}).click();const saved=validateSnapshot(JSON.parse(await readFile((await(await next).path())!,"utf8")));expect(saved.demo.find(p=>p.id==="contoh-baru")?.archived).toBe(true);
});
test("admin responsif, keyboard, reduced motion dan terpisah dari publik",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});await page.keyboard.press("Tab");await expect(page.getByRole("link",{name:"Lewati navigasi"})).toBeFocused();await page.keyboard.press("Enter");await expect(page.getByRole("main")).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
  await page.addScriptTag({content:axe.source});expect(await page.evaluate(async()=>(await window.axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]})).violations.map(v=>v.id))).toEqual([]);
  await page.goto("./#beranda");await expect(page.locator('a[href*="/admin"]')).toHaveCount(0);expect(await page.evaluate(()=>performance.getEntriesByType("resource").map(r=>r.name).some(n=>/assets\/(?:Dashboard|PlaceEditor|model|admin)-/.test(n)))).toBe(false);
});
test("draft rusak dipertahankan, storage diblokir dan perubahan belum diekspor",async({page})=>{
  await page.evaluate(()=>localStorage.setItem("cirebon-admin-draft:v1","{rusak"));
  await page.reload();await expect(page.getByRole("button",{name:"Unduh salinan pemulihan"})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem("cirebon-admin-draft:v1"))).toBe("{rusak");
  await nav(page,"Ekspor & impor");page.once("dialog",d=>d.accept());await page.getByRole("button",{name:"Buang draft"}).click();
  await page.evaluate(()=>Object.defineProperty(Storage.prototype,"setItem",{value(){throw new DOMException("Diblokir","SecurityError")}}));
  await nav(page,"Beranda");await page.getByLabel("Judul",{exact:true}).fill("Draf sementara");
  await expect(page.getByRole("status")).toContainText("Penyimpanan browser tidak tersedia");
  const dialog=page.waitForEvent("dialog");const closing=page.close({runBeforeUnload:true});const alert=await dialog;expect(alert.type()).toBe("beforeunload");await alert.dismiss();await closing;
  await expect(page.getByLabel("Judul",{exact:true})).toHaveValue("Draf sementara");
  await nav(page,"Ekspor & impor");const wait=page.waitForEvent("download");await page.getByRole("button",{name:"Unduh cadangan lengkap"}).click();await wait;
});
