import {site} from "../config/public";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, GitFork as Github } from "lucide-react";
import { categories, regions, type Place } from "../lib/catalog";
import { repo, repositoryUrl } from "../lib/repository";
import { primary, outline, field } from "../components/styles";
export default function ContributionForm({
  place,
  announce,
}: {
  place?: Place;
  announce: (text: string) => void;
}) {
  const [issue, setIssue] = useState("");
  const [error, setError] = useState("");
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const target = String(data.get("Repositori") ?? "").trim();
    const destination = repo || repositoryUrl(target);
    if (!destination) {
      setError("Gunakan format pemilik/nama-repositori.");
      return;
    }
    data.delete("Repositori");
    for (const input of e.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "[required]",
    )) {
      if (!input.value.trim()) {
        setError(`Lengkapi kolom ${input.name}.`);
        input.focus();
        return;
      }
    }
    const mapLink = String(data.get("Tautan peta") ?? "").trim();
    if (
      mapLink &&
      (!URL.canParse(mapLink) || !["https:", "http:"].includes(new URL(mapLink).protocol))
    ) {
      setError("Tautan peta harus menggunakan https:// atau http://.");
      return;
    }
    const params = new URLSearchParams({
      labels: site.contribution.label,
      title: `${place ? "Koreksi data" : "Usulan tempat"}: ${String(data.get("Nama tempat")).trim()}`,
      body: [
        place ? `Usulan koreksi untuk entri: ${place.id}` : site.contribution.template,
        ...[...data.entries()].map(
          ([label, text]) => `${label}: ${String(text).trim() || "Belum diketahui"}`,
        ),
      ].join("\n\n"),
    });
    if (params.toString().length > 7600) {
      setError("Draf terlalu panjang untuk tautan GitHub. Ringkas catatan atau kolom lainnya.");
      return;
    }
    setError("");
    setIssue(`${destination}/issues/new?${params}`);
    announce("Draf Issue siap dibuka.");
  }
  return (
    <>
      <p className="mb-4 text-sm leading-6 text-sage">
        {site.contribution.help}
      </p>
      {!repo && (
        <p className="mb-4 rounded-xl bg-[#f1e7d8] p-3 text-sm text-rust">
          Repositori resmi belum diatur. Masukkan repositori yang kamu kelola untuk mencoba alur
          ini.
        </p>
      )}
      <form
        onSubmit={prepare}
        onChange={() => {
          setIssue("");
          setError("");
        }}
        className="grid gap-4 sm:grid-cols-2"
      >
        {!repo && (
          <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
            Repositori GitHub
            <input
              name="Repositori"
              placeholder="pemilik/nama-repositori"
              required
              maxLength={100}
              className={field}
            />
          </label>
        )}
        <label className="grid gap-1 text-sm font-semibold">
          Nama tempat
          <input
            name="Nama tempat"
            required
            defaultValue={place?.name}
            maxLength={100}
            className={field}
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Kategori
          <select name="Kategori" required defaultValue={place?.category ?? ""} className={field}>
            <option value="">Pilih kategori</option>
            {[...categories, "Ruang Kerja", "Lainnya"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Wilayah
          <select name="Wilayah" required defaultValue={place?.region ?? ""} className={field}>
            <option value="">Pilih wilayah</option>
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        {(
          [
            ["Kecamatan", "text", place?.district ?? "", true],
            ["Alamat", "text", "", !place],
            ["Tautan peta", "url", "", false],
            ["Harga per orang", "text", "", false],
            ["Jam buka", "text", "", false],
            ["Fasilitas", "text", "", false],
            ["Vibe", "text", "", false],
            ["Sumber informasi", "text", "", true],
          ] as const
        ).map(([label, type, value, required]) => (
          <label key={label} className="grid gap-1 text-sm font-semibold">
            {label}
            <input
              className={field}
              type={type}
              name={label}
              defaultValue={value}
              required={required}
              maxLength={240}
            />
          </label>
        ))}
        <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
          {place ? "Apa yang perlu dikoreksi?" : "Catatan tambahan"}
          <textarea rows={3} name="Catatan" required={!!place} maxLength={550} className={field} />
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold text-rust sm:col-span-2">
            {error}
          </p>
        )}
        <button className={`${primary} sm:col-span-2`} disabled={!!issue}>
          <Github size={18} /> Siapkan draf Issue
        </button>
        {issue && (
          <a className={`${outline} sm:col-span-2`} href={issue} target="_blank" rel="noreferrer">
            Buka draf di GitHub <ArrowUpRight size={17} />
          </a>
        )}
      </form>
    </>
  );
}
