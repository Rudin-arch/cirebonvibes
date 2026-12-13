import {site,flags,isDemo,isReference} from "./config/public";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Compass,
  FolderHeart,
  GitFork as Github,
  Grid2X2,
  Heart,
  House,
  List,
  Map as MapIcon,
  Menu,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Chip, Cloud, EmptyState, Logo, Photo, SectionHeading } from "./components/ui";
import { PlaceCard } from "./components/PlaceCard";
import Dialog from "./components/Dialog";
import { layout, outline, primary, field } from "./components/styles";
import {
  places,
  categories,
  regions,
  facilities,
  findPlaces,
  emptyFilters,
  price,
  type Filters,
  type Place,
  type View,
} from "./lib/catalog";
import { uniqueIds, readItems, readCollections } from "./lib/storage";
import { detailId, routeFromHash } from "./lib/route";
import { repo } from "./lib/repository";
import ContributionForm from "./features/ContributionForm";
import Home from "./pages/Home";
import Detail from "./pages/Detail";
import LeafletMap from "./components/MapPreview";
const mainNav = [
  { label: site.identity.navHome, href: "beranda", icon: House },
  { label: site.identity.navExplore, href: "eksplorasi", icon: Compass },
  { label: site.identity.navMap, href: "peta", icon: MapIcon },
  { label: site.identity.navFavorites, href: "favorit", icon: Heart },
  { label: site.identity.navAbout, href: "tentang", icon: Plus },
].filter(n=>(n.href!=="peta"||flags.map)&&(n.href!=="favorit"||flags.favorites));
export default function App() {
  const [hashRoute, setRoute] = useState(() => routeFromHash(window.location.hash));
  const route=(hashRoute==="peta"&&!flags.map)||(hashRoute==="favorit"&&!flags.favorites)?"nonaktif":hashRoute;
  const [menu, setMenu] = useState(false);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [heroQuery, setHeroQuery] = useState("");
  const [sort, setSort] = useState("recommended");
  const [view, setView] = useState<View>("grid");
  const [sidebar, setSidebar] = useState(true);
  const [filterDialog, setFilterDialog] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [sheet, setSheet] = useState(false);
  const drag = useRef<number | null>(null);
  const dragged = useRef(false);
  const [dialog, setDialog] = useState<"add" | "report" | "collection" | "manage" | null>(null);
  const [notice, setNotice] = useState("");
  const [favorites, setFavorites] = useState(() =>
    uniqueIds(
      readItems("cirebon-favorites"),
      places.map((p) => p.id),
    ),
  );
  const [collections, setCollections] = useState(() =>
    readCollections(readItems("cirebon-collections"), favorites),
  );
  const [collection, setCollection] = useState("");
  const [favoriteCategory, setFavoriteCategory] = useState("");
  const [collectionError, setCollectionError] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [clock, tick] = useState(() => new Date());
  useEffect(() => {
    const update = () => {
      setRoute(routeFromHash(window.location.hash));
      setDialog(null);
      setFilterDialog(false);
      setMenu(false);
      setSelected(undefined);
      setSheet(false);
      requestAnimationFrame(() => {
        document.getElementById("konten")?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
    };
    window.addEventListener("hashchange", update);
    let timer: number;
    function updateClock() {
      tick(new Date());
      window.clearTimeout(timer);
      timer = window.setTimeout(updateClock, 60000 - (Date.now() % 60000));
    }
    updateClock();
    document.addEventListener("visibilitychange", updateClock);
    return () => {
      window.removeEventListener("hashchange", update);
      document.removeEventListener("visibilitychange", updateClock);
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("cirebon-favorites", JSON.stringify(favorites));
      localStorage.setItem("cirebon-collections", JSON.stringify(collections));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [favorites, collections]);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(id);
  }, [notice]);
  const toggle = (id: string) => {
    const removing = favorites.includes(id);
    setFavorites((old) => (removing ? old.filter((x) => x !== id) : [...old, id]));
    if (removing) {
      setCollections((old) => old.map((c) => ({ ...c, ids: c.ids.filter((x) => x !== id) })));
      if (route === "favorit")
        requestAnimationFrame(() => document.getElementById("favorit-hasil")?.focus());
    }
    setNotice(removing ? "Tempat dihapus dari favorit." : "Tempat ditambahkan ke favorit.");
  };
  const update = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setSelected(undefined);
    setFilters((old) => ({ ...old, [key]: value, ...(key === "region" ? { district: "" } : {}) }));
  };
  const active = Object.values(filters).filter(Boolean).length;
  const start = (partial: Partial<Filters> = {}) => {
    setFilters({ ...emptyFilters, ...partial });
    setView("grid");
    window.location.hash = "eksplorasi";
  };
  const results = useMemo(() => findPlaces(places, filters, sort, clock), [filters, sort, clock]);
  const mapMode = route === "peta" || (route === "eksplorasi" && view === "map");
  const detail = places.find((p) => p.id === detailId(route));
  const selectedPlace = results.find((p) => p.id === selected);
  const saved = places.filter((p) => favorites.includes(p.id));
  const currentCollection = flags.collections ? collections.find((c) => c.name === collection) : undefined;
  const collectionPlaces = saved.filter(
    (p) => !currentCollection || currentCollection.ids.includes(p.id),
  );
  const favoriteResults = collectionPlaces.filter(
    (p) => !favoriteCategory || favoriteCategory === p.category,
  );
  const districts = site.taxonomy.districts
    .filter((district) => !filters.region || site.taxonomy.regions.find((region) => region.label === filters.region)?.id === district.region)
    .map((district) => district.label);
  const reset = () => {
    setFilters(emptyFilters);
    setSelected(undefined);
  };
  const cards = (items: Place[], list = false) => (
    <div
      className={`grid gap-5 ${list ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"}`}
    >
      {items.map((p) => (
        <PlaceCard key={p.id} p={p} favorites={favorites} toggle={toggle} list={list} />
      ))}
    </div>
  );
  const filterFields = (
    <div className="grid gap-3">
      {(
        [
          ["region", "Wilayah", regions.map((x) => [x, x])],
          ["district", "Kecamatan", districts.map((x) => [x, x])],
          ["category", "Kategori", categories.map((x) => [x, x])],
           ["vibe", "Vibe", site.taxonomy.vibes.map((x) => [x.label, x.label])],
          [
            "budget",
             isReference ? "Harga tercantum (rujukan)" : "Anggaran per orang",
            [
              ["20000", "Hingga Rp20 ribu"],
              ["35000", "Hingga Rp35 ribu"],
              ["50000", "Hingga Rp50 ribu"],
            ],
          ],
          ["facility", "Fasilitas", facilities.map((x) => [x, x])],
        ] as [Exclude<keyof Filters, "open" | "query">, string, string[][]][]
      ).map(([key, label, values]) => (
        <label key={key} className="grid gap-1.5 text-sm font-semibold text-forest">
          {label}
          <select
            value={filters[key]}
            onChange={(e) => update(key, e.target.value)}
            className={field}
          >
            <option value="">Semua</option>
            {values.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
      ))}
      {flags.openNow && (<label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={filters.open}
          onChange={(e) => update("open", e.target.checked)}
          className="size-5 accent-forest"
        />{" "}
         {isReference ? "Buka menurut jadwal rujukan" : "Buka sekarang"}
      </label>)}
      <button className={outline} onClick={reset}>
        Atur ulang filter
      </button>
    </div>
  );
  const searchBox = (hero = false) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (hero) start({ query: heroQuery });
      }}
    >
      <div
        className={`flex items-center gap-2 rounded-[14px] border border-line bg-white p-1.5 ${hero ? "max-w-[515px]" : ""}`}
      >
        <Search size={20} className="ml-2 shrink-0 text-sage" aria-hidden />
        <input
          className="min-h-11 min-w-0 flex-1 rounded-lg px-1 text-sm placeholder:text-sage"
          aria-label="Cari tempat, makanan, lokasi, atau vibe"
          placeholder={
            hero ? "Cari tempat, makanan, atau vibe…" : "Cari tempat, makanan, lokasi, atau vibe…"
          }
          value={hero ? heroQuery : filters.query}
          onChange={(e) => (hero ? setHeroQuery(e.target.value) : update("query", e.target.value))}
        />
        {hero ? (
          <button className={`${primary} shrink-0 px-3 sm:px-5`}>{site.home.cta}</button>
        ) : (
          filters.query && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => update("query", "")}
              className="grid size-11 place-items-center rounded-lg text-sage"
            >
              <X size={18} />
            </button>
          )
        )}
      </div>
    </form>
  );
  const contribute = flags.contribution && (
    <section className="relative isolate overflow-hidden rounded-3xl bg-forest px-6 py-10 text-white sm:px-12 sm:py-12">
      <Cloud className="pointer-events-none absolute -right-10 -bottom-16 -z-10 w-[490px] text-[#436850]" />
      <p className="text-sm font-bold tracking-widest text-sand uppercase">
        Dari warga, untuk warga
      </p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Punya tempat andalan?
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-6 text-[#ebefe7] sm:text-base">
        Bantu orang lain menemukan sudut Cirebon yang kamu suka. Tempat sederhana pun bisa jadi
        favorit baru.
      </p>
      {flags.contribution && (<button onClick={() => setDialog("add")} className={`${outline} mt-6 border-white`}>
        <Plus size={18} /> Tambah Tempat
      </button>)}
    </section>
  );
  function createCollection(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    if (
      !name ||
      collections.some((c) => c.name.toLocaleLowerCase("id") === name.toLocaleLowerCase("id"))
    ) {
      setCollectionError("Masukkan nama koleksi yang belum digunakan.");
      return;
    }
    const ids = Array.from(new FormData(e.currentTarget).getAll("place"), String);
    setCollections((old) => [...old, { name, ids }]);
    setCollection(name);
    setFavoriteCategory("");
    setDialog(null);
    setNotice("Koleksi dibuat.");
  }
  return (
    <>
      <button
        onClick={() => document.getElementById("konten")?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[750] focus:rounded-xl focus:bg-white focus:p-3 focus:text-forest"
      >
        Lewati ke konten
      </button>
      <header className="sticky top-0 z-[700] border-b border-line bg-ivory">
        <div className={`${layout} flex h-[68px] items-center justify-between gap-4 lg:h-[76px]`}>
          <Logo />
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {mainNav.map((n) => (
              <a
                key={n.href}
                href={`#${n.href}`}
                aria-current={route === n.href ? "page" : undefined}
                className={`relative flex min-h-11 items-center px-3 text-sm font-semibold transition-colors xl:px-4 ${route === n.href ? "text-forest after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-rust" : "text-sage hover:text-forest"}`}
              >
                {n.label}
              </a>
            ))}
          </nav>
          {flags.contribution && (<button
            onClick={() => setDialog("add")}
            className={`${primary} max-lg:hidden! lg:inline-flex`}
          >
            <Plus size={18} /> Tambah Tempat
          </button>)}
          <button
            aria-label={menu ? "Tutup menu" : "Buka menu"}
            aria-expanded={menu}
            aria-controls="mobile-nav"
            onClick={() => setMenu(!menu)}
            className={`${outline} px-3 lg:hidden`}
          >
            {menu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menu && (
          <nav
            id="mobile-nav"
            aria-label="Menu lainnya"
            className={`${layout} grid gap-1 border-t border-line py-3 lg:hidden`}
          >
            <a
              className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-sage"
              href="#tentang"
              onClick={() => setMenu(false)}
            >
              {site.identity.navAbout}
            </a>
            {flags.contribution && (<button
              className={`${primary} mt-2`}
              onClick={() => {
                setMenu(false);
                setDialog("add");
              }}
            >
              <Plus size={18} /> Tambah Tempat
            </button>)}
          </nav>
        )}
      </header>
      <main id="konten" tabIndex={-1} className="scroll-mt-24">
        {route === "beranda" && (
          <Home search={searchBox(true)} start={start} cards={cards} contribute={contribute} />
        )}

        {(route === "eksplorasi" || route === "peta") && (
          <section className={`${layout} py-8 lg:py-10`}>
            <SectionHeading
              as="h1"
               label={isDemo ? "Data contoh fiktif" : isReference ? "Data rujukan · 13 Desember 2026" : "Direktori terverifikasi"}
              title={route === "peta" ? "Peta Cirebon" : "Eksplorasi Cirebon"}
              subtitle={
                 isReference ? route === "peta" ? "38 tempat dari sumber yang dihimpun per 13 Desember 2026. Koordinat belum tersedia; gunakan daftar dan alamat pada detail." : "Jelajahi 38 tempat dari sumber yang dihimpun per 13 Desember 2026. Jam dan harga dapat berubah." : !isDemo ? "Jelajahi tempat dengan informasi terverifikasi." : route === "peta"
                  ? "Pilih penanda simulasi untuk melihat contoh tempat."
                  : "Coba cari dan saring tempat. Nama, harga, jam, dan lokasi hanya contoh."
              }
            />
            <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_auto]">
              {searchBox()}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setFilterDialog(true)}
                  className={`${outline} ${!mapMode ? "lg:hidden" : ""}`}
                >
                  <SlidersHorizontal size={17} /> Filter{active > 0 ? ` (${active})` : ""}
                </button>
                {!mapMode && (
                  <button
                    aria-expanded={sidebar}
                    onClick={() => setSidebar(!sidebar)}
                    className={`${outline} max-lg:hidden! lg:inline-flex`}
                  >
                    <SlidersHorizontal size={17} />{" "}
                    {sidebar ? "Sembunyikan filter" : "Tampilkan filter"}
                    {active > 0 ? ` (${active})` : ""}
                  </button>
                )}
                {route === "eksplorasi" && (
                  <div
                    className="flex rounded-xl border border-line bg-white p-1"
                    aria-label="Tampilan hasil"
                  >
                    {(
                      [
                        { id: "grid", icon: Grid2X2, text: "Kisi" },
                        { id: "list", icon: List, text: "Daftar" },
                        { id: "map", icon: MapIcon, text: "Peta" },
                      ] as const
                    ).filter(x=>x.id!=="map"||flags.map).map(({ id, icon: Icon, text }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setView(id);
                          setSheet(false);
                        }}
                        aria-pressed={view === id}
                        aria-label={text}
                        title={text}
                        className={`grid size-11 place-items-center rounded-lg ${view === id ? "bg-forest text-white" : "text-sage hover:bg-ivory"}`}
                      >
                        <Icon size={17} />
                      </button>
                    ))}
                  </div>
                )}
                {route === "peta" && (
                  <a href="#eksplorasi" onClick={() => setView("grid")} className={outline}>
                    <List size={17} /> Lihat direktori
                  </a>
                )}
              </div>
            </div>
            <div
              className={`mb-4 flex flex-wrap items-center gap-2 ${!mapMode ? "lg:hidden" : ""}`}
            >
              {regions.map((r) => (
                <button
                  key={r}
                  aria-pressed={filters.region === r}
                  className={filters.region === r ? primary : outline}
                  onClick={() => update("region", filters.region === r ? "" : r)}
                >
                  {r}
                </button>
              ))}
              {flags.openNow && (<button
                aria-pressed={filters.open}
                className={filters.open ? primary : outline}
                onClick={() => update("open", !filters.open)}
              >
                   <Clock3 size={16} /> {isReference ? "Buka menurut jadwal" : "Buka sekarang"}
              </button>)}
            </div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-forest" aria-live="polite">
                {results.length} tempat ditemukan
              </p>
              <label className="flex items-center gap-2 text-sm text-sage">
                Urutkan{" "}
                <select className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="recommended">Rekomendasi</option>
                  <option value="price">Harga terendah</option>
                  <option value="name">Nama A–Z</option>
                   {flags.openNow && (<option value="open">{isReference ? "Buka menurut jadwal" : "Sedang buka"}</option>)}
                </select>
              </label>
            </div>
            {mapMode ? (
              <div className="relative isolate grid overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-[340px_1fr] xl:grid-cols-[390px_1fr]">
                <aside
                  aria-label="Daftar tempat di peta"
                  className={`absolute inset-x-0 bottom-0 z-[510] overflow-y-auto rounded-t-2xl border-t border-line bg-white ${sheet ? "max-h-[64%]" : "max-h-[82px]"} lg:static lg:order-first lg:max-h-[620px] lg:rounded-none lg:border-t-0`}
                >
                  <button
                    className="flex min-h-12 w-full touch-none items-center justify-center gap-2 text-sm font-bold text-forest lg:hidden"
                    aria-expanded={sheet}
                    onPointerDown={(e) => {
                      dragged.current = false;
                      drag.current = e.clientY;
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerUp={(e) => {
                      const from = drag.current;
                      drag.current = null;
                      if (from !== null && Math.abs(e.clientY - from) > 24) {
                        dragged.current = true;
                        setSheet(e.clientY < from);
                      }
                    }}
                    onClick={(e) => {
                      if (e.detail === 0 || !dragged.current) setSheet((x) => !x);
                    }}
                  >
                    <span className="h-1 w-8 rounded-full bg-sage" /> {results.length} tempat{" "}
                    <ChevronDown size={16} className={sheet ? "" : "rotate-180"} />
                  </button>
                  <div
                    className={`${sheet ? "grid border-t border-line" : "hidden lg:grid"} gap-2 p-3`}
                  >
                    {results.map((p) => (
                      <div
                        key={p.id}
                        className={`flex items-center gap-2 rounded-xl border p-2 ${selected === p.id ? "border-sage bg-[#edf1e9]" : "border-line"}`}
                      >
                        <button
                          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
                          onClick={() => {
                            setSelected(p.id);
                            setSheet(false);
                          }}
                          aria-pressed={selected === p.id}
                        >
                          <span className="block size-14 shrink-0 overflow-hidden rounded-lg">
                            <Photo name={p.photo} alt="" />
                          </span>
                          <span>
                            <strong className="block text-sm text-forest">{p.name}</strong>
                            <span className="text-sm text-sage">
                              {p.district} · {price(p)}
                            </span>
                          </span>
                        </button>
                        <a
                          href={`#tempat/${p.id}`}
                          aria-label={`Detail ${p.name}`}
                          className="grid size-11 shrink-0 place-items-center rounded-lg text-forest hover:bg-ivory"
                        >
                          <ArrowUpRight size={18} />
                        </a>
                      </div>
                    ))}
                    {!results.length && (
                      <button onClick={reset} className={outline}>
                        Tidak ada hasil · Atur ulang
                      </button>
                    )}
                  </div>
                </aside>
                <div className="relative h-[min(74dvh,620px)] min-h-[430px] max-lg:[&_.leaflet-bottom]:bottom-[49px]">
                  <LeafletMap
                    items={results}
                    selected={selected}
                    onSelect={(id) => {
                      setSelected(id);
                      setSheet(false);
                    }}
                  />
                  {selectedPlace && (
                    <div className="absolute inset-x-3 bottom-[75px] z-[500] flex max-w-sm items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-md lg:bottom-6">
                      <div className="size-14 shrink-0 overflow-hidden rounded-lg">
                        <Photo name={selectedPlace.photo} alt="" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <a
                          className="font-bold text-forest hover:underline"
                          href={`#tempat/${selectedPlace.id}`}
                        >
                          {selectedPlace.name}
                        </a>
                        <p className="mt-1 text-sm text-sage">
                          {selectedPlace.district} · {price(selectedPlace)}
                        </p>
                      </div>
                      <button
                        className="grid size-11 shrink-0 place-items-center rounded-full border border-line"
                        aria-label="Tutup pratinjau"
                        onClick={() => setSelected(undefined)}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className={`grid gap-6 ${sidebar ? "lg:grid-cols-[235px_minmax(0,1fr)]" : ""}`}>
                {sidebar && (
                  <aside className="hidden self-start rounded-2xl border border-line bg-white p-4 lg:block">
                    <h2 className="mb-4 text-lg font-extrabold text-forest">Saring tempat</h2>
                    {filterFields}
                  </aside>
                )}
                {results.length ? (
                  cards(results, view === "list")
                ) : (
                  <div className="rounded-2xl border border-line bg-white p-8">
                    <h2 className="text-xl font-extrabold text-forest">
                      Belum ada tempat yang cocok
                    </h2>
                    <p className="my-3 text-sm text-sage">
                      Coba kata kunci lain atau longgarkan pilihan filter.
                    </p>
                    <button className={outline} onClick={reset}>
                      Atur ulang filter
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {detail && (
          <Detail
            key={detail.id}
            detail={detail}
            start={start}
            favorites={favorites}
            toggle={toggle}
            cards={cards}
            setNotice={setNotice}
            report={() => setDialog("report")}
          />
        )}
        {route === "favorit" && (
          <section className={`${layout} min-h-[60vh] py-8 lg:py-10`}>
            <div className="relative isolate mb-7 overflow-hidden rounded-3xl bg-forest px-6 py-8 text-white sm:px-10">
              <Cloud className="pointer-events-none absolute -right-12 -bottom-12 -z-10 w-96 text-[#527661]" />
              <p className="text-sm font-bold tracking-[.15em] text-sand uppercase">
                Koleksi pribadi
              </p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-[-.05em] sm:text-5xl">
                Tempat favorit
              </h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-[#e4ebe2]">
                Kumpulkan tempat yang ingin kamu jelajahi. Koleksi tersimpan di browser ini untuk
                alamat situs ini, tanpa akun.
              </p>
            </div>
            {storageError && (
              <p role="alert" className="mb-4 rounded-xl bg-[#f1e7d8] p-3 text-sm text-rust">
                Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di tab ini.
              </p>
            )}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-forest">Koleksi kamu</h2>
              {flags.collections && (<button
                className={outline}
                onClick={() => {
                  setCollectionError("");
                  setDialog("collection");
                }}
              >
                <Plus size={17} /> Buat koleksi
              </button>)}
            </div>
            <div className="mb-4 flex gap-2 overflow-x-auto p-1.5" aria-label="Pilihan koleksi">
              <Chip
                active={!collection}
                onClick={() => {
                  setCollection("");
                  setFavoriteCategory("");
                }}
              >
                <Heart size={16} /> Semua favorit ({saved.length})
              </Chip>
              {flags.collections && collections.map((c) => (
                <Chip
                  key={c.name}
                  active={collection === c.name}
                  onClick={() => {
                    setCollection(c.name);
                    setFavoriteCategory("");
                  }}
                >
                  <FolderHeart size={16} /> {c.name} (
                  {saved.filter((p) => c.ids.includes(p.id)).length})
                </Chip>
              ))}
            </div>
            {currentCollection && (
              <div className="mb-4">
                <button className={outline} onClick={() => setDialog("manage")}>
                  Kelola isi koleksi
                </button>
              </div>
            )}
            {collectionPlaces.length > 0 && (
              <div
                aria-label="Filter kategori favorit"
                className="mb-4 flex gap-2 overflow-x-auto p-1.5"
              >
                {[
                  "",
                  ...new Set(collectionPlaces.map((p) => p.category)),
                  ...(favoriteCategory &&
                  !collectionPlaces.some((p) => p.category === favoriteCategory)
                    ? [favoriteCategory]
                    : []),
                ].map((c) => (
                  <Chip
                    key={c}
                    active={favoriteCategory === c}
                    onClick={() => setFavoriteCategory(c)}
                  >
                    {c || "Semua kategori"}
                  </Chip>
                ))}
              </div>
            )}
            <p
              id="favorit-hasil"
              tabIndex={-1}
              aria-live="polite"
              className="mb-4 text-sm font-semibold text-sage"
            >
               {favoriteResults.length} tempat {isDemo ? "contoh fiktif" : isReference ? "dari data rujukan" : "terverifikasi"}
            </p>
            {favoriteResults.length ? (
              cards(favoriteResults)
            ) : (
              <EmptyState
                title={
                  currentCollection && !collectionPlaces.length
                    ? "Koleksi ini masih kosong"
                    : saved.length && favoriteCategory
                      ? "Tidak ada favorit di kategori ini"
                      : "Belum ada tempat favorit"
                }
                description={
                  currentCollection && !collectionPlaces.length
                    ? "Tambahkan tempat dari daftar favorit atau simpan tempat baru saat menjelajah."
                    : "Ketuk ikon hati pada kartu untuk menyimpan tempat yang menarik buatmu."
                }
              >
                <div className="flex flex-wrap justify-center gap-2">
                  {favoriteCategory && (
                    <button className={outline} onClick={() => setFavoriteCategory("")}>
                      Semua kategori
                    </button>
                  )}
                  <button className={primary} onClick={() => start()}>
                    Mulai Eksplorasi <ArrowRight size={17} />
                  </button>
                </div>
              </EmptyState>
            )}
          </section>
        )}
        {route === "tentang" && (
          <section className={`${layout} py-10`}>
            <SectionHeading
              as="h1"
              label="Tentang kami"
              title="Cirebon, sesuai vibe kamu."
              subtitle={site.identity.description}
            />
            <p className="mb-8 max-w-2xl leading-7 text-sage">
              {site.home.about}
            </p>
            {contribute}
          </section>
        )}
        {!["beranda", "eksplorasi", "peta", "favorit", "tentang"].includes(route) && !detail && (
          <section className={`${layout} py-12`}>
            <h1 className="text-3xl font-extrabold text-forest">Halaman tidak ditemukan</h1>
            <a href="#beranda" className={`${primary} mt-5`}>
              Kembali ke beranda
            </a>
          </section>
        )}
      </main>

      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-[695] border-t border-line bg-ivory pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="mx-auto grid h-[63px] max-w-[640px] grid-cols-4 gap-1 px-2 py-1">
          {mainNav.filter(n=>n.href!=="tentang").map(({ label, href, icon: Icon }) => {
            const activeTab = route === href || (!!detail && href === "eksplorasi");
            return (
              <a
                key={href}
                href={`#${href}`}
                aria-current={route === href ? "page" : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-sm font-semibold tracking-tight ${activeTab ? "bg-[#e1ebe1] text-forest" : "text-sage hover:bg-white"}`}
              >
                <Icon size={20} aria-hidden />
                {label}
              </a>
            );
          })}
        </div>
      </nav>
      <footer
        className={`bg-forest text-white ${detail ? "pb-[calc(124px+env(safe-area-inset-bottom))]" : "pb-[calc(64px+env(safe-area-inset-bottom))]"} lg:pb-0`}
      >
        <div className={`${layout} grid gap-6 py-9 sm:grid-cols-[1.2fr_1fr] sm:items-start`}>
          <div>
            <Logo light />
            <p className="mt-2 text-sm text-[#e4ebe2]">{site.identity.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 sm:justify-end">
            <a
              className="inline-flex min-h-11 items-center text-sm hover:underline"
              href="#tentang"
            >
              {site.identity.navAbout}
            </a>
            <a
              className="inline-flex min-h-11 items-center text-sm hover:underline"
              href="#eksplorasi"
            >
              Eksplorasi
            </a>
            {site.identity.social && <a href={site.identity.social} className="py-3" rel="noopener noreferrer">Media sosial</a>}{site.identity.contact && <a href={site.identity.contact} className="py-3" rel="noopener noreferrer">Kontak</a>}{repo ? (
              <a
                className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline"
                href={repo}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={17} /> Repositori GitHub <ArrowUpRight size={15} />
              </a>
            ) : (
              <span className="inline-flex min-h-11 items-center gap-2 text-sm">
                <Github size={17} /> Repositori belum diatur
              </span>
            )}
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-t border-[#5b786b] pt-4 text-sm text-[#e4ebe2] sm:col-span-2">
            <span>© {new Date().getFullYear()} {site.identity.name}</span>
            <span>Dibuat untuk penjelajah Cirebon.</span>
          </div>
        </div>
      </footer>
      {filterDialog && (
        <Dialog title="Saring tempat" close={() => setFilterDialog(false)} sheet>
          {filterFields}
          <button onClick={() => setFilterDialog(false)} className={`${primary} mt-4 w-full`}>
            Tampilkan {results.length} tempat
          </button>
        </Dialog>
      )}
      {(dialog === "add" || dialog === "report") && (
        <Dialog
          title={dialog === "add" ? "Tambah tempat" : "Laporkan koreksi"}
          close={() => setDialog(null)}
        >
          <ContributionForm place={dialog === "report" ? detail : undefined} announce={setNotice} />
        </Dialog>
      )}
      {(dialog === "collection" || dialog === "manage") && (
        <Dialog
          title={dialog === "manage" ? "Kelola isi koleksi" : "Buat koleksi"}
          close={() => setDialog(null)}
        >
          <form
            className="grid gap-4"
            onSubmit={
              dialog === "manage"
                ? (e) => {
                    e.preventDefault();
                    const ids = new FormData(e.currentTarget).getAll("place").map(String);
                    setCollections((old) =>
                      old.map((c) => (c.name === collection ? { ...c, ids } : c)),
                    );
                    setFavoriteCategory("");
                    setDialog(null);
                    setNotice("Isi koleksi diperbarui.");
                  }
                : createCollection
            }
          >
            {dialog === "collection" && (
              <label className="grid gap-1 text-sm font-semibold">
                Nama koleksi
                <input
                  name="name"
                  required
                  maxLength={36}
                  placeholder="Misalnya: Ngopi sore"
                  className={field}
                  onChange={() => setCollectionError("")}
                />
              </label>
            )}
            {saved.length ? (
              <fieldset>
                <legend className="mb-1 text-sm font-bold text-forest">
                  Pilih tempat dari favorit
                </legend>
                {saved.map((p) => (
                  <label key={p.id} className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="place"
                      value={p.id}
                      defaultChecked={
                        dialog === "manage" && !!currentCollection?.ids.includes(p.id)
                      }
                      className="size-5 accent-forest"
                    />{" "}
                    {p.name}
                  </label>
                ))}
              </fieldset>
            ) : (
              <p className="text-sm text-sage">
                Simpan tempat dengan ikon hati untuk mengisinya nanti.
              </p>
            )}
            {collectionError && dialog === "collection" && (
              <p role="alert" className="text-sm text-rust">
                {collectionError}
              </p>
            )}
            <button className={primary}>
              {dialog === "manage" ? "Simpan perubahan" : "Buat koleksi"}
            </button>
          </form>
        </Dialog>
      )}
      {notice && (
        <p
          role="status"
          className={`fixed right-4 ${detail ? "bottom-[calc(136px+env(safe-area-inset-bottom))]" : "bottom-[calc(76px+env(safe-area-inset-bottom))]"} z-[710] max-w-[calc(100%-2rem)] rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white shadow-lg lg:bottom-5`}
        >
          {notice}
        </p>
      )}
    </>
  );
}
