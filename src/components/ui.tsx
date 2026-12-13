import {site} from "../config/public";
import { useState } from "react";
import type { ReactNode } from "react";
import { Heart, ImageOff, MapPin } from "lucide-react";
import { outline, primary } from "./styles";
export function Chip({
  children,
  active,
  onClick,
}: {
  children: ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`${active ? primary : outline} shrink-0 whitespace-nowrap`}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="grid justify-items-center rounded-3xl border border-dashed border-[#9baa9d] bg-white px-6 py-12 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-[#e5ede5] text-forest">
        <Heart size={24} />
      </span>
      <h3 className="text-xl font-extrabold text-forest">{title}</h3>
      <p className="mt-2 mb-5 max-w-sm text-sm leading-6 text-sage">{description}</p>
      {children}
    </div>
  );
}
export function Photo({
  name,
  alt,
  placeholder,
  className = "",
  eager = false,
}: {
  name: string | null;
  alt: string;
  placeholder?: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!name || failed === name)
    return (
      placeholder
        ? <img src={`${import.meta.env.BASE_URL}images/${placeholder}`} alt={alt} className={`h-full w-full object-cover ${className}`} />
        : <div
            role={alt ? "img" : undefined}
            aria-label={alt || undefined}
            className={`flex h-full w-full items-center justify-center bg-[#e7ebdf] text-forest ${className}`}
          >
            <ImageOff aria-hidden />
          </div>
    );
  const base = `${import.meta.env.BASE_URL}images/`;
  return (
    <picture className="contents">
      {["hero", "empal", "jamblang", "gejrot", "kopi"].includes(name) && (
        <source media="(max-width: 639px)" srcSet={`${base}compact/${name}.webp`} />
      )}
      <img
        src={`${base}${name.includes(".") ? name : name+".webp"}`}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        onError={() => setFailed(name)}
        className={`h-full w-full object-cover ${className}`}
      />
    </picture>
  );
}
export function Cloud({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 340 163" fill="none" className={className}>
      {[0, 11, 22, 33, 44, 55].map((n, i) => (
        <path
          key={n}
          transform={`translate(${n} ${n * 0.83}) scale(${1 - i * 0.068})`}
          d="M4 127c22-20 50-24 75-21 13 2 25-3 28-16 5-23 22-33 43-30 14 2 21-5 26-17 11-25 37-35 61-18 17 12 30 19 48 16 20-4 35 8 49 26-21-7-39-7-52 4-13 11-31 10-48 5-12-4-23 1-29 14-11 25-31 31-53 25-21-6-36 5-53 13-27 12-60-10-95-1Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a
      href="#beranda"
      aria-label={`${site.identity.name.replaceAll(" ", "")}, beranda`}
      className={`inline-flex min-h-11 items-center gap-2.5 font-display text-[21px] font-extrabold tracking-[-0.055em] ${light ? "text-white" : "text-forest"}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-9 place-items-center rounded-[11px] ${light ? "bg-white text-forest" : "bg-forest text-white"}`}
      >
        {site.identity.logo ? <img className="size-full rounded-[inherit] object-cover" src={import.meta.env.BASE_URL+site.identity.logo} alt="" /> : <MapPin size={21} strokeWidth={2.35} />}
      </span>
      <span>
        {site.identity.name === "Cirebon Vibes" ? <>Cirebon<span className={light ? "text-sand" : "text-rust"}>Vibes</span></> : site.identity.name}
      </span>
    </a>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.15em] text-rust">
      <span className="h-px w-5 bg-current" aria-hidden />
      {children}
    </p>
  );
}
export function SectionHeading({
  label,
  title,
  subtitle,
  action,
  as: Heading = "h2",
}: {
  label: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <Eyebrow>{label}</Eyebrow>
        <Heading className="mt-2 text-[30px] leading-tight font-extrabold tracking-[-.052em] text-forest sm:text-[38px]">
          {title}
        </Heading>
        {subtitle && <p className="mt-2 text-sm leading-6 text-sage sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
