import {flags} from "../config/public";
import { ArrowUpRight, Heart, MapPin, Wifi } from "lucide-react";
import { price, type Place } from "../lib/catalog";
import { isOpen, statusText } from "../lib/hours";
import { Photo } from "./ui";
export function Favorite({
  p,
  favorites,
  toggle,
}: {
  p: Place;
  favorites: string[];
  toggle: (id: string) => void;
}) {
  if (!flags.favorites) return null;
  const saved = favorites.includes(p.id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`${saved ? "Hapus dari" : "Simpan ke"} favorit: ${p.name}`}
      onClick={() => toggle(p.id)}
      className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-forest transition-colors hover:bg-[#f6e5dc]"
    >
      <Heart size={19} className={saved ? "fill-rust text-rust" : ""} />
    </button>
  );
}
export function PlaceCard({
  p,
  favorites,
  toggle,
  list = false,
}: {
  p: Place;
  favorites: string[];
  toggle: (id: string) => void;
  list?: boolean;
}) {
  const open = isOpen(p);
  return (
    <article
      className={`group relative overflow-hidden rounded-[20px] border border-line bg-white ${list ? "sm:grid sm:grid-cols-[minmax(180px,0.72fr)_1fr]" : ""}`}
    >
      <a
        href={`#tempat/${p.id}`}
        aria-label={`Lihat ${p.name}`}
        className={`block overflow-hidden ${list ? "h-48 sm:h-auto sm:min-h-52" : "h-48 lg:h-[205px]"}`}
      >
        <Photo
          name={p.photo}
          alt={p.photo ? p.photoAlt : "Foto tempat belum tersedia"}
          placeholder={p.status === "reference" ? p.category === "Kafe" || p.category === "Kedai Kopi" ? "placeholder-kopi.svg" : "placeholder-kuliner.svg" : undefined}
          className="transition-transform duration-300 group-hover:scale-[1.035]"
        />
      </a>
      <div className="absolute top-3 right-3 z-[1]">
        <Favorite p={p} favorites={favorites} toggle={toggle} />
      </div>
      <div className={`p-4 sm:p-5 ${list ? "sm:pr-16" : ""}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#edf1e9] px-2.5 py-1 text-xs font-bold text-forest">
            {p.category}
          </span>
          <span
            className={`flex items-center gap-1.5 text-xs font-semibold ${open ? "text-[#166534]" : "text-rust"}`}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {statusText(p)}
          </span>
        </div>
        <h3 className="mt-2 text-xl font-extrabold tracking-[-.035em] text-forest">
          <a href={`#tempat/${p.id}`} className="hover:underline">
            {p.name}
          </a>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-sage">
          <MapPin size={15} /> {p.district} <span aria-hidden>·</span> {price(p)}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.vibes.slice(0, 2).map((v) => (
            <span key={v} className="rounded-lg border border-line px-2 py-1 text-xs font-medium">
              {v}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 border-t border-line pt-2 text-sm">
          <span className="inline-flex items-center gap-1.5 text-sage">
            {p.facilities.includes("Wi-Fi") && <Wifi size={15} />}
            {p.facilities.slice(0, 2).join(" · ")}
          </span>
          <a
            href={`#tempat/${p.id}`}
            className="inline-flex min-h-11 items-center gap-1 font-bold text-forest hover:underline"
          >
            Detail <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </article>
  );
}
