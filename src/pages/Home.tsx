import {Fragment} from "react";
import {site,isDemo,isReference,flags} from "../config/public";
import type { ReactNode } from "react";
import { MapPin, Map as MapIcon, ArrowUpRight, ArrowRight } from "lucide-react";
import { places, regions, type Filters, type Place } from "../lib/catalog";
import { Cloud, Photo, SectionHeading } from "../components/ui";
import { layout, outline } from "../components/styles";
import { vibes } from "../components/vibes";
type Props = {
  search: ReactNode;
  start: (filters?: Partial<Filters>) => void;
  cards: (items: Place[]) => ReactNode;
  contribute: ReactNode;
};
export default function Home({ search, start, cards, contribute }: Props) {
  const blocks={
hero: (      <section className="relative isolate overflow-hidden border-b border-line">
        <Cloud className="pointer-events-none absolute -bottom-14 -left-[100px] -z-10 hidden w-[392px] text-[#e5e5d8] lg:block" />
        <div
          className={`${layout} grid items-center gap-8 pt-9 pb-8 lg:grid-cols-12 lg:gap-8 lg:pt-10 lg:pb-10 xl:gap-10`}
        >
          <div className="lg:col-span-6 xl:pr-5">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#f1e7d8] px-3 py-2 text-xs font-bold tracking-[.12em] text-rust uppercase">
               <MapPin size={15} /> {isDemo ? "Demo · " : isReference ? "Data rujukan · 13 Desember 2026 · " : ""}Panduan lokal Cirebon
            </div>
            <h1 className="text-[clamp(2.65rem,7vw,4rem)] leading-[1.075] font-extrabold tracking-[-.068em] text-forest lg:text-[clamp(3rem,4.65vw,4.45rem)]">
              {site.home.title}
              <br />
              {site.home.prefix}{" "}
              <span className="relative inline-block whitespace-nowrap text-sage">
                {site.home.accent}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 280 15"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-1 h-3 w-[96%] text-sand"
                >
                  <path
                    d="M2 11C67 2 157-1 277 7M66 13c59-6 123-5 177-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-[400px] text-base leading-7 text-sage lg:text-[18px]">
              {site.home.subtitle}
            </p>
            <div className="mt-6">{search}</div>
            {flags.map && (<a
              href="#peta"
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-forest hover:underline"
            >
              <MapIcon size={19} /> Jelajahi Peta <ArrowUpRight size={16} />
            </a>)}
          </div>
          <figure className="relative h-[305px] overflow-hidden rounded-[24px] bg-forest sm:h-[400px] lg:col-span-6 lg:h-[465px]">
            <Photo
              name="hero"
              alt="Ilustrasi empal gentong berkuah rempah dalam mangkuk keramik di atas meja kayu"
              eager
              className="object-[54%_53%]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/85 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-6">
              <div>
                <p className="mb-1 text-xs font-bold tracking-[.15em] text-[#f1cfa8] uppercase">
                  Cita rasa khas Cirebon
                </p>
                <p className="font-display text-[22px] font-extrabold tracking-tight sm:text-[25px]">
                  Empal Gentong
                </p>
              </div>
              {!isReference && places.some(p=>p.id==="empal-gentong") && (<a
                 href="#tempat/empal-gentong"
                 aria-label="Lihat contoh tempat Empal Gentong"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-forest hover:bg-[#f1e7d8]"
              >
                <ArrowUpRight size={20} />
              </a>)}
            </figcaption>
          </figure>
        </div>
      </section>),
vibes: (      <section className={`${layout} py-10 lg:py-11`}>
        <SectionHeading
          label="Pilih suasanamu"
          title="Lagi pengin vibe apa?"
          subtitle="Mulai dari suasana yang kamu cari, bukan cuma dari lokasinya."
        />
        <div className="flex snap-x gap-2.5 overflow-x-auto p-1.5 sm:grid sm:grid-cols-4 lg:grid-cols-8 lg:gap-3">
          {vibes.map(({ name, icon: Icon, tone }) => (
            <button
              key={name}
              onClick={() => start({ vibe: name })}
              className="group flex min-h-[100px] min-w-[97px] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-white px-2 py-3 text-center text-sm font-bold leading-tight text-forest transition-colors hover:border-sage hover:bg-[#f4f5ed] sm:min-w-0 lg:min-h-[106px]"
            >
              <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
                <Icon size={20} strokeWidth={1.9} />
              </span>
              {name}
            </button>
          ))}
        </div>
      </section>),
pilihan: (      <section className="border-y border-line bg-[#f0f1e9]">
        <div className={`${layout} py-10 lg:py-12`}>
          <SectionHeading
            label="Pilihan Cirebon Vibes"
            title="Tempat yang patut dicoba"
             subtitle={isDemo?"Contoh fiktif: dari semangkuk empal hangat sampai sudut tenang untuk ngopi.":isReference?"Tempat dari sumber yang dihimpun per 13 Desember 2026. Informasi dapat berubah.":"Pilihan tempat dari katalog terverifikasi."}
            action={
              <button onClick={() => start()} className={outline}>
                Lihat Semua Tempat <ArrowRight size={17} />
              </button>
            }
          />
          {cards(places.slice(0, 3))}
        </div>
      </section>),
wilayah: (      <section className={`${layout} py-12`}>
        <SectionHeading label="Kenali wilayahnya" title="Dua wilayah, banyak cerita" />
        <div className="grid gap-4 sm:grid-cols-2">
          {regions.map((r, i) => (
            <button
              key={r}
              onClick={() => start({ region: r })}
              className={`relative isolate flex min-h-44 flex-col items-start justify-end overflow-hidden rounded-3xl p-6 text-left text-white ${i ? "bg-sage" : "bg-forest"}`}
            >
              <Cloud className="absolute -top-3 -right-20 -z-10 w-80 text-white/25" />
              <MapPin size={23} />
              <span className="mt-3 font-display text-2xl font-extrabold">{r}</span>
              <span className="mt-2 flex items-center gap-2 text-sm font-semibold">
                {i ? "Dari sentra batik hingga teras terbuka" : "Dari pasar lama hingga kedai kopi"}{" "}
                <ArrowUpRight size={16} />
              </span>
            </button>
          ))}
        </div>
      </section>),
kuliner: (      <section className={`${layout} pb-12`}>
        <SectionHeading label="Rasa yang khas" title="Kalau ke Cirebon, cicipi ini" />
        <div className="grid gap-4 sm:grid-cols-3">
          {places
            .filter((p) => site.home.featured.includes(p.id)).sort((a,b)=>site.home.featured.indexOf(a.id)-site.home.featured.indexOf(b.id))
            .map((p) => ({ p, name: p.foods[0] ?? p.name }))
            .map(({ p, name }) => (
              <a
                href={`#tempat/${p.id}`}
                key={p.id}
                className="overflow-hidden rounded-2xl border border-line bg-white hover:border-sage"
              >
                <div className="h-40">
                   <Photo name={p.photo} alt={p.photo?`Foto ${name}`:"Foto tempat belum tersedia"} placeholder={p.status==="reference"?(p.category==="Kafe"||p.category==="Kedai Kopi"?"placeholder-kopi.svg":"placeholder-kuliner.svg"):undefined} />
                </div>
                <span className="flex min-h-14 items-center justify-between p-4 font-display capitalize text-lg font-extrabold text-forest">
                  {name}
                  <ArrowUpRight size={18} />
                </span>
              </a>
            ))}
        </div>
      </section>),
kontribusi: (      <div className={`${layout} pb-12`}>{contribute}</div>),
};return <>{site.home.sections.filter(id=>id!=="kontribusi"||flags.contribution).map(id=><Fragment key={id}>{blocks[id]}</Fragment>)}</>;
}
