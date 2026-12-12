import { expect, test, type Page } from "@playwright/test";
import axe from "axe-core";
import site from "../../src/config/site.json" with { type: "json" };
declare global {
  interface Window {
    axe: typeof axe;
  }
}

test.beforeEach(async ({ page }) => {
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort());
});
const mobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;
function nav(page: Page) {
  return page.getByRole("navigation", { name: mobile(page) ? "Navigasi bawah" : "Navigasi utama" });
}
async function openFilters(page: Page) {
  if (mobile(page)) await page.getByRole("button", { name: /^Filter(?: \(|$)/ }).click();
  return mobile(page)
    ? page.getByRole("dialog")
    : page.getByRole("complementary").filter({ hasText: "Saring tempat" });
}

test("pencarian makanan → detail → favorit dan koleksi, riwayat dan muat ulang", async ({
  page,
}) => {
  await page.goto("./#beranda");
  await page.getByRole("textbox", { name: /Cari tempat/ }).fill("NASI JAMBLANG");
  await page.getByRole("button", { name: "Cari Tempat" }).click();
  await expect(page.getByText("1 tempat ditemukan")).toBeVisible();
  await page.getByRole("link", { name: "Detail", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Pawon Daun Senja" })).toBeVisible();
  await expect(page.getByText("Rp15.000–40.000", { exact: false }).first()).toBeVisible();
  await page.getByRole("button", { name: "Simpan ke favorit: Pawon Daun Senja" }).first().click();
  await nav(page).getByRole("link", { name: "Favorit" }).click();
  await page.goBack();
  await expect(page).toHaveURL(/#tempat\/nasi-jamblang$/);
  await page.goForward();
  await page.reload();
  await page.getByRole("button", { name: "Buat koleksi" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nama koleksi").fill("Makan siang");
  await dialog.getByLabel("Pawon Daun Senja").check();
  await dialog.getByRole("button", { name: "Buat koleksi" }).click();
  await page.getByRole("button", { name: "Kelola isi koleksi" }).click();
  await dialog.getByLabel("Pawon Daun Senja").uncheck();
  await dialog.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByText("Koleksi ini masih kosong")).toBeVisible();
  await page.getByRole("button", { name: "Semua favorit (1)" }).click();
  await page.getByRole("button", { name: "Makan siang (0)" }).click();
  await page.getByRole("button", { name: "Kelola isi koleksi" }).click();
  await dialog.getByLabel("Pawon Daun Senja").check();
  await dialog.getByRole("button", { name: "Simpan perubahan" }).click();
  await page.getByRole("button", { name: "Hapus dari favorit: Pawon Daun Senja" }).click();
  await expect(page.getByRole("button", { name: "Makan siang (0)" })).toBeVisible();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("cirebon-collections")!)),
  ).toEqual([{ name: "Makan siang", ids: [] }]);
});

test("filter, harga, hasil kosong, daftar dan peta memakai hasil yang sama", async ({ page }) => {
  await page.goto("./#eksplorasi");
  const panel = await openFilters(page);
  await panel.getByLabel("Wilayah").selectOption("Kota Cirebon");
  await panel.getByLabel("Kecamatan").selectOption("Kejaksan");
  await panel.getByLabel("Wilayah").selectOption("Kabupaten Cirebon");
  await expect(panel.getByLabel("Kecamatan")).toHaveValue("");
  await panel.getByLabel("Anggaran per orang").selectOption("20000");
  await panel.getByLabel("Kategori").selectOption("Jajanan Lokal");
  if (mobile(page)) await panel.getByRole("button", { name: "Tampilkan 0 tempat" }).click();
  await expect(page.getByRole("heading", { name: "Belum ada tempat yang cocok" })).toBeVisible();
  await page.getByRole("button", { name: "Atur ulang filter" }).last().click();
  await page.getByLabel("Urutkan").selectOption("price");
  await page.getByRole("button", { name: "Daftar", exact: true }).click();
  await expect(page.locator("article h3").first()).toHaveText("Gerobak Gejrot Awan");
  await page.getByLabel("Cari tempat, makanan, lokasi, atau vibe").fill("kopi sela");
  await page.getByRole("button", { name: "Peta", exact: true }).click();
  await expect(page.getByText(/Sebagian peta dasar/)).toBeVisible();
  await expect(page.locator(".leaflet-marker-icon")).toHaveCount(1);
  await page.locator(".leaflet-marker-icon").click();
  await expect(page.getByRole("button", { name: "Tutup pratinjau" })).toBeVisible();
  await nav(page).getByRole("link", { name: "Peta" }).click();
  await expect(page.getByText("1 tempat ditemukan")).toBeVisible();
  if (mobile(page)) await page.getByRole("button", { name: "1 tempat", exact: true }).click();
  await page.getByRole("link", { name: "Detail Kopi Sela" }).click();
  await expect(page.getByRole("heading", { name: "Kopi Sela", exact: true })).toBeVisible();
});

test("dialog kontribusi: keyboard, validasi dan draf yang ditinjau pengguna", async ({ page }) => {
  await page.goto("./#tentang");
  const opener = page.getByRole("main").getByRole("button", { name: "Tambah Tempat" });
  await opener.click();
  const dialog = page.getByRole("dialog");
  const target = site.identity.githubRepository || "tim-contoh/direktori";
  const repositoryField = dialog.getByLabel("Repositori GitHub");
  if (site.identity.githubRepository) {
    await expect(repositoryField).toHaveCount(0);
  } else {
    await repositoryField.fill(target);
  }
  await dialog.getByLabel("Nama tempat").fill("Kedai Contoh");
  await dialog.getByRole("combobox", { name: "Kategori", exact: true }).selectOption("Kedai Kopi");
  await dialog.getByLabel("Wilayah").selectOption("Kota Cirebon");
  await dialog.getByLabel("Kecamatan").fill("Kejaksan");
  await dialog.getByLabel("Alamat").fill("Alamat ilustrasi");
  await dialog.getByLabel("Sumber informasi").fill("Data uji lokal");
  await dialog.getByRole("button", { name: "Siapkan draf Issue" }).click();
  const link = dialog.getByRole("link", { name: "Buka draf di GitHub" });
  const draft = new URL((await link.getAttribute("href"))!);
  expect(draft.origin + draft.pathname).toBe(`https://github.com/${target}/issues/new`);
  expect(draft.searchParams.get("labels")).toBe(site.contribution.label);
  expect(draft.searchParams.get("title")).toContain("Kedai Contoh");
  expect(draft.searchParams.get("body")).toContain("Data uji lokal");
  await dialog.getByLabel("Nama tempat").fill("Usulan diubah");
  await expect(link).toHaveCount(0);
  await dialog.getByRole("button", { name: "Tutup dialog" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Siapkan draf Issue" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("penyimpanan diblokir, foto gagal, slug asing dan reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Diblokir", "SecurityError");
      },
    }),
  );
  await page.route("**/kopi.webp", (r) => r.abort());
  await page.goto("./#tempat/kopi-sela");
  await expect(
    page.getByRole("img", { name: "Foto ilustrasi Kopi Sela" }).first(),
  ).toHaveJSProperty("tagName", "DIV");
  await page.getByRole("button", { name: "Simpan ke favorit: Kopi Sela" }).first().click();
  await nav(page).getByRole("link", { name: "Favorit" }).click();
  await expect(page.getByRole("alert")).toContainText("hanya berlaku di tab ini");
  await expect(page.getByRole("heading", { name: "Kopi Sela" })).toBeVisible();
  await page.goto("./#tempat/tidak-ada");
  await expect(page.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeVisible();
});

test("jadwal berubah pada menit WIB berikutnya; galeri dan bagikan bekerja", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-07T09:59:50+07:00") });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (value: string) => {
          sessionStorage.setItem("tautan-uji", value);
          return Promise.resolve();
        },
      },
    });
  });
  await page.goto("./#tempat/kopi-sela");
  const hours = page.getByRole("heading", { name: /Jam buka/ });
  await expect(hours).toContainText("Simulasi: tutup");
  await page.clock.fastForward(12000);
  await expect(hours).toContainText("Simulasi: buka");
  await page.getByRole("button", { name: "Bagikan", exact: true }).click();
  expect(await page.evaluate(() => sessionStorage.getItem("tautan-uji"))).toBe(page.url());
  await page.goto("./#tempat/empal-gentong");
  await page.getByRole("button", { name: "2 foto, perbesar foto pertama" }).click();
  await page.getByRole("button", { name: "Foto berikutnya" }).click();
  await expect(page.getByRole("dialog")).toContainText("2 / 2");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Laporkan koreksi" }).click();
  await expect(page.getByLabel("Nama tempat")).toHaveValue("Dapur Empal Awan Jati");
  await expect(page.getByLabel("Apa yang perlu dikoreksi?")).toBeVisible();
});

test("enam rute: aset, metadata, aksesibilitas dan lebar halaman", async ({ page, baseURL }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of [
    "beranda",
    "eksplorasi",
    "peta",
    "tempat/empal-gentong",
    "favorit",
    "tentang",
  ]) {
    await page.goto(`./#${route}`);
    await page.getByRole("main").getByRole("heading").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (route === "peta")
      await expect(page.locator(".leaflet-control-attribution")).toContainText("OpenStreetMap");
    if (route === "beranda") {
      expect(await page.locator("link[rel=icon]").getAttribute("href")).toBe(
        new URL(baseURL!).pathname + "favicon.png",
      );
      expect(
        await page.locator("figure img").evaluate(async (el) => {
          const img = el as HTMLImageElement;
          await img.decode();
          return img.naturalWidth;
        }),
      ).toBeGreaterThan(0);
      await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      route,
    ).toBeLessThanOrEqual(0);
    await page.addScriptTag({ content: axe.source });
    const issues = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        })
      ).violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    );
    expect(issues, route).toEqual([]);
  }
  expect(errors).toEqual([]);
});
