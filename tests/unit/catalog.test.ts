import { afterEach, describe, expect, it, vi } from "vitest";
import { emptyFilters, findPlaces, places, price } from "../../src/lib/catalog";
import { isOpen, scheduleText, cirebonNow } from "../../src/lib/hours";
import { uniqueIds, readItems, readCollections } from "../../src/lib/storage";
import { validateCatalog, type Place } from "../../src/lib/schema";
import { detailId, routeFromHash } from "../../src/lib/route";
import { repositoryUrl } from "../../src/lib/repository";
import demo from "../../src/data/places.demo.json";
import reference from "../../src/data/places.reference.json";
import {referencePlace} from "../../src/lib/reference";
import type {ReferenceCandidate} from "../../src/lib/reference.schema";
import site from "../../src/config/site.json";

const demoPlaces = demo as unknown as Place[];
const monday = (time: string) => new Date(`2026-12-07T${time}:00+07:00`);
const ranges: Pick<Place, "hours" | "exceptions"> = {
  hours: {
    0: [["21:00", "02:00"]],
    1: [
      ["09:00", "12:00"],
      ["13:00", "17:00"],
    ],
    2: [],
  },
  exceptions: {},
};
describe("jam WIB", () => {
  it.each([
    ["00:00", true],
    ["01:59", true],
    ["02:00", false],
    ["08:59", false],
    ["09:00", true],
    ["12:00", false],
    ["13:00", true],
    ["17:00", false],
  ] as const)("Senin %s → %s", (time, expected) =>
    expect(isOpen(ranges, monday(time))).toBe(expected),
  );
  it("jadwal tanggal khusus menggantikan jadwal biasa dan sisa interval kemarin", () => {
    const holiday = { ...ranges, exceptions: { "2026-12-07": [] } };
    expect(isOpen(holiday, monday("01:00"))).toBe(false);
    expect(isOpen(holiday, monday("09:00"))).toBe(false);
    expect(isOpen({ ...ranges, exceptions: { "2026-12-06": [] } }, monday("01:30"))).toBe(false);
  });
  it("membedakan tutup dan belum diketahui", () => {
    expect(isOpen({ hours: {}, exceptions: {} }, monday("10:00"))).toBeNull();
    expect(scheduleText()).toBe("Belum diketahui");
    expect(scheduleText([])).toBe("Tutup");
    expect(scheduleText([["22:00", "02:00"]])).toContain("+1 hari");
  });
  it("tengah malam WIB berganti tahun tanpa bergantung zona waktu perangkat", () => {
    expect(cirebonNow(new Date("2026-12-31T17:00:00Z"))).toMatchObject({
      date: "2027-01-01",
      previousDate: "2026-12-31",
      day: 5,
      time: "00:00",
    });
  });
});
describe("katalog demo", () => {
  it("lolos schema dengan ID favorit asli dan estimasi rupiah", () => {
    validateCatalog(demoPlaces, []);
    expect(demoPlaces.map((p) => p.id)).toEqual([
      "empal-gentong",
      "kopi-sela",
      "nasi-jamblang",
      "tahu-gejrot",
      "teras-trusmi",
    ]);
    expect(price(demoPlaces[0])).toBe("Rp25.000–50.000");
  });
  it.each([
    { id: "../tempat" },
    { priceMin: 100000 },
    { priceMax: 4.25 },
    { region: "Lainnya" },
    { district: "Kejaksan" },
    { coords: [-95, 108] },
    { photo: "../foto" },
    { sources: ["file:///foto"] },
    { sources: ["https://nama:sandi@example.com"] },
    { lastVerifiedAt: "2026-02-30" },
    { hours: { 7: [] } },
    { hours: { 0: [["25:00", "26:00"]] } },
    { exceptions: { "2026-02-31": [] } },
  ])("menolak data salah %j", (changes) =>
     expect(() => validateCatalog([{ ...demoPlaces[0], ...changes }], [])).toThrow(),
  );
  it("menolak duplikat lintas kelompok, data real tanpa bukti dan demo di file terverifikasi", () => {
    const verified = {
       ...demoPlaces[0],
      status: "verified",
      sources: ["https://example.com/"],
      lastVerifiedAt: "2025-01-01",
    };
    expect(() => validateCatalog([], [verified])).not.toThrow();
     expect(() => validateCatalog(demoPlaces, [verified])).toThrow(/ganda/);
    expect(() => validateCatalog([], [{ ...verified, sources: [] }])).toThrow();
     expect(() => validateCatalog([], demoPlaces)).toThrow(/berkas/);
  });
  it("pencarian makanan dan gabungan filter", () => {
    const filters = {
      ...emptyFilters,
      query: " JAMBLANG nasi ",
      region: "Kota Cirebon",
      vibe: "Keluarga",
      district: "Kejaksan",
      facility: "Parkir",
      category: "Kuliner Tradisional",
      budget: "15000",
      open: true,
    };
    expect(findPlaces(demoPlaces, filters, "name", monday("08:00")).map((p) => p.id)).toEqual([
      "nasi-jamblang",
    ]);
    expect(findPlaces(demoPlaces, { ...filters, budget: "14999" }, "name", monday("08:00"))).toEqual(
      [],
    );
    expect(findPlaces(demoPlaces, { ...filters, query: "zzz" }, "name", monday("08:00"))).toEqual([]);
  });
  it("pengurutan tidak mengubah sumber dan jam tidak diketahui tidak dihitung buka", () => {
    expect(findPlaces(demoPlaces, emptyFilters, "price")[0].id).toBe("tahu-gejrot");
    expect(findPlaces(demoPlaces, emptyFilters, "name")[0].id).toBe("empal-gentong");
    expect(
      findPlaces([{ ...demoPlaces[0], hours: {} }], { ...emptyFilters, open: true }, "open"),
    ).toEqual([]);
  });
});
describe("katalog rujukan 13 Desember 2026", () => {
  it("memuat taksonomi resmi 5 kecamatan kota dan 40 kecamatan kabupaten", () => {
    const city = site.taxonomy.districts.filter((district) => district.region === "Kota Cirebon");
    const county = site.taxonomy.districts.filter((district) => district.region === "Kabupaten Cirebon");
    expect(city.filter((district) => !district.id.includes("belum")).map((district) => district.id)).toEqual(["Harjamukti", "Kejaksan", "Kesambi", "Lemahwungkuk", "Pekalipan"]);
    expect(county).toHaveLength(42); // 40 resmi, alias data lama, dan label kecamatan yang belum diketahui
    expect(county.map((district) => district.id)).toContain("Tengahtani");
    expect(county.map((district) => district.id)).toContain("Weru");
    expect(site.identity.logo).toBe("images/logo-ikon.jpeg");
    expect(places.find((place) => place.id === "empal-gentong-h-apud")?.district).toBe("Tengahtani");
  });
  it("memuat 38 tempat tanpa foto atau koordinat rekaan, tidak mengklaim verifikasi", () => {
    expect(places).toHaveLength(38);
    expect(places.every(p=>p.status==="reference" && p.lastVerifiedAt===null && p.coords===null && p.photo===null)).toBe(true);
    expect(()=>validateCatalog(demoPlaces,[],undefined,(reference as ReferenceCandidate[]).map(referencePlace))).not.toThrow();
    expect(price(places.find(p=>p.id==="nasi-jamblang-ibu-nur")!)).toBe("Harga belum tersedia");
    expect(price(places.find(p=>p.id==="empal-gentong-bu-darma")!)).toBe("Rp25.000");
    expect(price(places.find(p=>p.id==="tepian-rasa-cirebon")!)).toBe("Rp15.000–197.000 per menu");
    expect(places.filter(p=>p.priceMin===0)).toHaveLength(28);
    expect(findPlaces(places,emptyFilters,"price")[0].id).toBe("docang-ibu-wiwi");
    expect(findPlaces(places,{...emptyFilters,budget:"20000"},"name").every(p=>p.priceMin>0)).toBe(true);
    expect(places.find(p=>p.id==="kafe-anti-galau")?.notes).toContain("bukan per orang");
    expect(places.find(p=>p.id==="kafe-anti-galau")?.dataQuality).toBe("lengkap");
  });
  it("menghitung jam lintas hari dari sumber, tanpa mengarang jam yang kosong", () => {
    const docang=places.find(p=>p.id==="docang-ibu-wiwi")!;
    expect(isOpen(docang,monday("01:00"))).toBe(true);
    expect(isOpen(places.find(p=>p.id==="mi-koclok-mas-edi")!,monday("10:00"))).toBeNull();
    expect(isOpen(places.find(p=>p.id==="seblak-prasmanan-lemahabang")!,monday("10:00"))).toBe(true);
  });
});
describe("penyimpanan, rute dan draf", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("JSON rusak dan penyimpanan diblokir tetap dapat dibaca sebagai kosong", () => {
    vi.stubGlobal("localStorage", { getItem: () => "{rusak" });
    expect(readItems("cirebon-favorites")).toEqual([]);
    vi.stubGlobal("localStorage", {
      getItem() {
        throw new Error("Diblokir");
      },
    });
    expect(readItems("cirebon-collections")).toEqual([]);
  });
  it("membersihkan ID ganda/yatim dan menyatukan koleksi lama", () => {
    const favorites = uniqueIds(
      ["kopi-sela", "kopi-sela", "asing"],
       demoPlaces.map((p) => p.id),
    );
    expect(favorites).toEqual(["kopi-sela"]);
    expect(
      readCollections(
        [
          null,
          { name: "Sore", ids: ["asing", "kopi-sela"] },
          { name: " sore ", ids: ["kopi-sela"] },
        ],
        favorites,
      ),
    ).toEqual([{ name: "Sore", ids: favorites }]);
  });
  it("hash kosong, detail dan segmen ekstra", () => {
    expect(routeFromHash("")).toBe("beranda");
    expect(detailId(routeFromHash("#tempat/kopi-sela"))).toBe("kopi-sela");
    expect(detailId("tempat/kopi-sela/ekstra")).toBeUndefined();
  });
  it("membatasi tujuan draf ke repositori GitHub", () => {
    expect(repositoryUrl(" tim/demo ")).toBe("https://github.com/tim/demo");
    for (const raw of ["", "https://example.com", "../..", "tim/a?b", "tim/proyek/path"])
      expect(repositoryUrl(raw)).toBe("");
  });
});
