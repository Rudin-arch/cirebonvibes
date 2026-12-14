import { useEffect, useState } from "react";
import type { ReferenceCandidate } from "../lib/reference.schema";

type Session = { authenticated: boolean; login?: string };
type SourceData = { places: ReferenceCandidate[]; csrf: string };
type Notice = { kind: "error" | "success" | "info"; text: string };

async function jsonResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? `Permintaan gagal (${response.status}).`);
  return result as T;
}

export default function PrivateReferenceAdmin() {
  const [login, setLogin] = useState("");
  const [csrf, setCsrf] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pull, setPull] = useState<{ number: number; url: string } | null>(null);

  async function loadData() {
    const result = await jsonResponse<SourceData>(await fetch("/api/admin/data", {
      credentials: "same-origin",
      cache: "no-store",
    }));
    setText(JSON.stringify(result.places, null, 2));
    setCsrf(result.csrf);
    setPull(null);
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const session = await jsonResponse<Session>(await fetch("/api/admin/session", {
          credentials: "same-origin",
          cache: "no-store",
        }));
        if (!active) return;
        if (session.authenticated && session.login) {
          setLogin(session.login);
          await loadData();
        }
      } catch (error) {
        if (active) setNotice({ kind: "error", text: error instanceof Error ? error.message : "Admin belum siap." });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  async function propose(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    setPull(null);
    try {
      const places: unknown = JSON.parse(text);
      const result = await jsonResponse<{ number: number; url: string }>(await fetch("/api/admin/proposal", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
        body: JSON.stringify({ places }),
      }));
      setPull(result);
      setNotice({ kind: "success", text: `PR #${result.number} berhasil dibuat. Periksa sumber dan perubahan sebelum merge.` });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Usulan gagal dibuat." });
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-CSRF-Token": csrf },
      });
    } finally {
      location.reload();
    }
  }

  return (
    <main className="min-h-screen bg-ivory px-4 py-8 text-ink sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.15em] text-rust">Cirebon Vibes · akses privat</p>
            <h1 className="mt-2 text-3xl font-extrabold text-forest">Kelola data rujukan</h1>
            <p className="mt-2 text-sm text-sage">Perubahan diajukan sebagai pull request; tidak langsung mengubah situs produksi.</p>
          </div>
          {login && (
            <div className="flex items-center gap-3">
              <span className="text-sm">Masuk sebagai <b>@{login}</b></span>
              <button className="rounded-lg border border-line px-3 py-2 text-sm font-semibold" onClick={() => void logout()}>Keluar</button>
            </div>
          )}
        </header>

        {loading ? <p role="status">Memeriksa sesi admin…</p> : !login ? (
          <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-forest">Login diperlukan</h2>
            <p className="my-3 leading-6">Gunakan akun GitHub yang telah diizinkan untuk mengakses editor rujukan privat.</p>
            {notice && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{notice.text}</p>}
            <a className="inline-flex rounded-lg bg-forest px-4 py-3 font-bold text-white" href="/api/admin/login">Masuk dengan GitHub</a>
          </section>
        ) : (
          <form onSubmit={(event) => void propose(event)} className="space-y-5">
            <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-bold text-forest">JSON katalog rujukan</h2>
              <p className="mt-2 text-sm leading-6 text-sage">
                Sumber dimuat dari <code>main</code>. Pertahankan ID lama. Setiap entri wajib menyertakan sumber HTTPS.
                Harga/jam yang tidak diketahui biarkan kosong; koordinat dan foto hanya boleh diisi dengan bukti yang sesuai.
                Status tetap data rujukan sampai proses verifikasi terpisah.
              </p>
              <label className="mt-4 block text-sm font-bold" htmlFor="reference-json">Data JSON</label>
              <textarea
                id="reference-json"
                spellCheck={false}
                value={text}
                onChange={(event) => { setText(event.target.value); setPull(null); }}
                className="mt-2 min-h-[62vh] w-full rounded-xl border border-line bg-[#fbfbf8] p-4 font-mono text-xs leading-5 text-ink focus-visible:outline-2 focus-visible:outline-forest"
                aria-describedby="reference-help"
              />
              <p id="reference-help" className="mt-2 text-xs text-sage">Validasi server memeriksa skema, ID unik, kecamatan/wilayah, sumber HTTPS, dan mencegah penghapusan entri. Foto di luar cakupan editor ini.</p>
            </section>
            {notice && <p className={`rounded-xl p-4 text-sm ${notice.kind === "error" ? "bg-red-50 text-red-800" : notice.kind === "success" ? "bg-green-50 text-green-900" : "bg-sand/20 text-forest"}`} role={notice.kind === "error" ? "alert" : "status"}>{notice.text}</p>}
            {pull && <a className="block break-all rounded-xl border border-line bg-white p-4 font-semibold text-forest underline" href={pull.url} target="_blank" rel="noreferrer">Buka PR #{pull.number} untuk ditinjau</a>}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={saving} onClick={() => { setLoading(true); void loadData().then(() => setNotice({ kind: "info", text: "Data terbaru dari main dimuat." })).catch((error: unknown) => setNotice({ kind: "error", text: error instanceof Error ? error.message : "Gagal memuat data." })).finally(() => setLoading(false)); }} className="rounded-lg border border-line bg-white px-4 py-3 font-bold text-forest disabled:opacity-50">Muat ulang dari main</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-forest px-5 py-3 font-bold text-white disabled:opacity-50">{saving ? "Mengajukan PR…" : "Validasi dan ajukan PR"}</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
