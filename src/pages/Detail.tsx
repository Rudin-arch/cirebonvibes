import {flags} from "../config/public";
import { useState, type ReactNode } from "react";
import { Map as MapIcon, Camera, ArrowLeft, ArrowRight, Share2 } from "lucide-react";
import { Photo, SectionHeading } from "../components/ui";
import Dialog from "../components/Dialog";
import LeafletMap from "../components/MapPreview";
import { Favorite } from "../components/PlaceCard";
import { primary, outline, layout } from "../components/styles";
import { places, price, type Place, type Filters } from "../lib/catalog";
import { cirebonNow, week, scheduleText, statusText, isOpen } from "../lib/hours";
import referenceCandidates from "../data/places.reference.json";
type Props = {
  detail: Place;
  favorites: string[];
  toggle: (id: string) => void;
  start: (filter: Partial<Filters>) => void;
  cards: (items: Place[]) => ReactNode;
  setNotice: (message: string) => void;
  report: () => void;
};
export default function Detail({
  detail,
  favorites,
  toggle,
  start,
  cards,
  setNotice,
  report,
}: Props) {
  const [gallery, setGallery] = useState(0);
  const [galleryOpen, showGallery] = useState(false);
  const galleryPhotos = detail.id === "empal-gentong" ? ["empal", "hero"] : [detail.photo];
  const referenceSources = detail.status === "reference"
    ? referenceCandidates.find((item) => item.id === detail.id)?.sources
    : undefined;
  async function share(p: Place) {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setNotice("Tautan tempat disalin.");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        setNotice("Tautan tidak dapat disalin. Gunakan alamat di bilah browser.");
    }
  }
  return (
    <>
      <section className={`${layout} py-8 lg:py-10`}>
        <a
          href="#eksplorasi"
          className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sage hover:underline"
        >
          <ArrowLeft size={18} /> Kembali ke eksplorasi
        </a>
        <SectionHeading
          as="h1"
           label={`${detail.category} · ${detail.status==="demo" ? "Contoh fiktif" : detail.status==="reference" ? "Data rujukan · 13 Desember 2026" : "Terverifikasi"}`}
          title={detail.name}
          subtitle={detail.district+(detail.status==="demo"?" · lokasi simulasi":"")}
          action={
            <div className="flex items-center gap-2">
              <Favorite p={detail} favorites={favorites} toggle={toggle} />
              {flags.share && (<button onClick={() => share(detail)} className={outline}>
                <Share2 size={17} /> Bagikan
              </button>)}
            </div>
          }
        />
        <div
          className={`mb-7 grid gap-3 ${galleryPhotos.length > 1 ? "sm:grid-cols-[1.65fr_1fr]" : ""}`}
        >
           {galleryPhotos.map((photo, i) => !photo ? (
             <div key="tanpa-foto" className="h-[255px] overflow-hidden rounded-2xl sm:h-[380px]">
               <Photo name={null} alt="Foto tempat belum tersedia" placeholder={detail.category==="Kafe"||detail.category==="Kedai Kopi"?"placeholder-kopi.svg":"placeholder-kuliner.svg"} />
             </div>
           ) : (
             <button
              key={photo}
              onClick={() => {
                setGallery(i);
                showGallery(true);
              }}
              aria-label={
                i === 0
                  ? `${galleryPhotos.length} foto, perbesar foto pertama`
                  : `Perbesar foto ${i + 1}`
              }
              className={`relative overflow-hidden rounded-2xl ${i ? "hidden h-[380px] sm:block" : "h-[255px] sm:h-[380px]"}`}
            >
              <Photo name={photo} alt={detail.photoAlt} />
              {i === 0 && (
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-bold text-forest">
                  <Camera size={17} /> {galleryPhotos.length} foto
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <div className="grid content-start gap-5">
            <article className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <h2 className="text-2xl font-extrabold text-forest">Tentang tempat ini</h2>
              <p className="mt-3 leading-7 text-sage">{detail.description}</p>
               <p className="mt-4 font-bold text-forest">
                   {price(detail)}{" "}
                   {detail.status === "reference" && detail.priceMin > 0 && <span className="text-sm font-normal text-sage">{detail.priceIsPerMenu ? "harga menu dari sumber, dapat berubah" : "harga dari sumber, dapat berubah"}</span>}
               </p>
              <h3 className="mt-5 font-extrabold text-forest">Fasilitas</h3>
              <p className="mt-2 text-sm text-sage">{detail.facilities.join(" · ")}</p>
              <h3 className="mt-5 font-extrabold text-forest">Cocok untuk</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {detail.vibes.map((v) => (
                  <button key={v} onClick={() => start({ vibe: v })} className={outline}>
                    {v}
                  </button>
                ))}
              </div>
            </article>
            <article className="rounded-2xl border border-line bg-white p-5 sm:p-7">
               <h2 className="text-xl font-extrabold text-forest">Informasi tempat</h2>
                {detail.status === "reference" && <p className="mt-2 text-sm text-sage">Data rujukan per 13 Desember 2026. Sumber berupa artikel; jam, harga, dan lokasi dapat berubah. Konfirmasi langsung sebelum berkunjung.</p>}
                {detail.status === "reference" && <p className="mt-2 text-sm text-sage">Kelengkapan data: {detail.dataQuality === "lengkap" ? "lengkap pada sumber" : detail.dataQuality === "minimal" ? "terbatas" : "sebagian"}.</p>}
                {detail.status === "reference" && detail.notes && <p className="mt-2 text-sm leading-6 text-sage">{detail.notes}</p>}
               <div className="mt-2 text-sm leading-6 text-sage">
                  {detail.status === "demo"
                    ? "Sumber: data contoh Cirebon Vibes. Foto, harga, jam, dan penanda bersifat ilustratif."
                    : referenceSources
                      ? referenceSources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="block break-words underline">{source.publisher}: {source.title}</a>)
                      : detail.sources.map(url=><a key={url} href={url} target="_blank" rel="noopener noreferrer" className="block break-all underline">{url}</a>)}
               </div>
               {detail.status === "verified" && <p className="mt-2 text-sm text-sage">Terakhir diverifikasi: {detail.lastVerifiedAt}.</p>}
              {flags.contribution && (<button className={`${outline} mt-4`} onClick={() => report()}>
                Laporkan koreksi
              </button>)}
            </article>
          </div>
          <div className="grid content-start gap-5">
            <article className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <h2 className="text-xl font-extrabold text-forest">
                Jam buka{" "}
                <span className={`ml-1 text-sm ${isOpen(detail) ? "text-[#166534]" : "text-rust"}`}>
                  {statusText(detail)}
                </span>
              </h2>
              <dl className="mt-3 grid gap-2 text-sm">
                {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                  <div
                    className={`flex justify-between ${day === cirebonNow().day ? "font-bold text-forest" : "text-sage"}`}
                    key={day}
                  >
                    <dt>{week[day]}</dt>
                    <dd>{detail.open24h ? "24 jam" : scheduleText(detail.hours[day])}</dd>
                  </div>
                ))}
              </dl>
              {Object.entries(detail.exceptions).map(([date, intervals]) => (
                <p className="mt-2 text-sm text-sage" key={date}>
                  Jadwal khusus {date}: {scheduleText(intervals)}
                </p>
              ))}
            </article>
            {flags.map && (<article className="overflow-hidden rounded-2xl border border-line bg-white">
              {detail.coords && (
                <div className="h-[260px]">
                  <LeafletMap
                    key={detail.id}
                    items={places.filter((p) => p.id === detail.id)}
                    selected={detail.id}
                    onSelect={() => setNotice(`${detail.district} · lokasi simulasi`)}
                  />
                </div>
              )}
              <div className="p-5">
                {detail.status === "verified" && detail.coords && <a className={outline} href={`https://www.openstreetmap.org/?mlat=${detail.coords[0]}&mlon=${detail.coords[1]}`} target="_blank" rel="noopener noreferrer">Buka koordinat terverifikasi</a>}
                 <h2 className="text-xl font-extrabold text-forest">{detail.status === "demo" ? "Lokasi simulasi" : "Lokasi"}</h2>
                 <p className="my-2 text-sm text-sage">
                   {detail.status === "demo" && detail.coords ? "Penanda ini bukan alamat bisnis. Jangan digunakan untuk merencanakan kunjungan." : detail.address ?? "Alamat belum tersedia."}
                 </p>
                 {!detail.coords && <p className="my-2 text-sm text-sage">Koordinat belum tersedia; tidak ada penanda untuk tempat ini.</p>}
                 {flags.map && (detail.coords || detail.status === "demo") && (<a className={primary} href="#peta">
                  <MapIcon size={17} /> {detail.status === "demo" ? "Peta demo" : "Peta tempat"}
                </a>)}
              </div>
            </article>)}
          </div>
        </div>
        <div className="mt-10">
          <SectionHeading label="Lanjut menjelajah" title="Tempat serupa" />
          {cards(
            places
              .filter((p) => p.id !== detail.id)
              .sort(
                (a, b) =>
                  b.vibes.filter((v) => detail.vibes.includes(v)).length -
                  a.vibes.filter((v) => detail.vibes.includes(v)).length,
              )
              .slice(0, 3),
          )}
        </div>
        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-[690] flex items-center justify-center gap-2 border-t border-line bg-ivory p-2 lg:hidden">
           {flags.map && (detail.coords || detail.status === "demo") && (<a className={primary} href="#peta">
            <MapIcon size={17} /> {detail.status === "demo" ? "Peta demo" : "Peta tempat"}
          </a>)}
          <Favorite p={detail} favorites={favorites} toggle={toggle} />
          {flags.share && (<button
            onClick={() => share(detail)}
            aria-label="Bagikan tempat"
            className={`${outline} px-3`}
          >
            <Share2 size={18} />
          </button>)}
        </div>
      </section>
       {galleryOpen && detail.photo && (
        <Dialog title={`Foto ${detail.name}`} close={() => showGallery(false)}>
          <div className="h-[320px] overflow-hidden rounded-xl">
            <Photo
              key={gallery}
              name={galleryPhotos[gallery]}
              alt={`Ilustrasi ${detail.name}, foto ${gallery + 1}`}
            />
          </div>
          {galleryPhotos.length > 1 && (
            <div className="mt-3 flex items-center justify-between">
              <button
                className={`${outline} px-3`}
                aria-label="Foto sebelumnya"
                onClick={() =>
                  setGallery((gallery + galleryPhotos.length - 1) % galleryPhotos.length)
                }
              >
                <ArrowLeft size={17} />
              </button>
              <span className="text-sm text-sage">
                {gallery + 1} / {galleryPhotos.length}
              </span>
              <button
                className={`${outline} px-3`}
                aria-label="Foto berikutnya"
                onClick={() => setGallery((gallery + 1) % galleryPhotos.length)}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </Dialog>
      )}
    </>
  );
}
