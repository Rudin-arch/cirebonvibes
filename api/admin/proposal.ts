import type { IncomingMessage, ServerResponse } from "node:http";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { site } from "../../src/config/public";
import { referenceCandidate } from "../../src/lib/reference.schema";
import {
  allowed, body, config, getSession, githubJson, installationToken, json, requestOrigin, validCsrf,
} from "./_shared";

const placesSchema = z.array(referenceCandidate).min(1).max(300);
type ContentFile = { content?: string; encoding?: string };
type GitRef = { object: { sha: string } };
type GitCommitBase = { tree: { sha: string } };
type GitBlob = { sha: string };
type GitTree = { sha: string };
type GitCommit = { sha: string };
type Pull = { html_url: string; number: number };

async function currentPlaces(repo: string, token: string, baseSha: string) {
  const file = await githubJson<ContentFile>(
    `https://api.github.com/repos/${repo}/contents/src/data/places.reference.json?ref=${baseSha}`,
    token,
  );
  if (file.encoding !== "base64" || !file.content) throw new Error("Katalog sumber tidak dapat dimuat.");
  const parsed = placesSchema.parse(JSON.parse(Buffer.from(file.content, "base64").toString("utf8")));
  return parsed;
}

export default async function proposal(req: IncomingMessage, res: ServerResponse) {
  try {
    const settings = config();
    const user = getSession(req, settings.sessionKey);
    if (req.method !== "POST") return json(res, 405, { error: "Metode tidak diizinkan." });
    if (!user || !allowed(user, settings)) return json(res, 401, { error: "Login GitHub diperlukan." });
    if (!requestOrigin(req, settings) || !validCsrf(req, user)) return json(res, 403, { error: "Permintaan tidak valid." });
    const payload = await body(req) as { places?: unknown };
    const parsed = placesSchema.safeParse(payload && typeof payload === "object" ? payload.places : null);
    if (!parsed.success) return json(res, 422, { error: "Data tidak lolos skema. Periksa format dan field sumber." });
    const places = parsed.data;
    const token = await installationToken(settings);
    const ids = places.map((place) => place.id);
    if (new Set(ids).size !== ids.length) return json(res, 422, { error: "ID tempat harus unik." });
    for (const place of places) {
      if (place.photo !== null) return json(res, 422, { error: `${place.id}: foto rujukan belum didukung; gunakan null.` });
      if (place.priceMin !== null && place.priceMax !== null && place.priceMin > place.priceMax) {
        return json(res, 422, { error: `${place.id}: harga minimum melebihi harga maksimum.` });
      }
      if (place.coordinates && (place.coordinates.lat < -90 || place.coordinates.lat > 90 ||
          place.coordinates.lng < -180 || place.coordinates.lng > 180)) {
        return json(res, 422, { error: `${place.id}: koordinat di luar batas lintang/bujur.` });
      }
      if (place.district && !site.taxonomy.districts.some((district) => district.id === place.district && district.region === place.region)) {
        return json(res, 422, { error: `${place.id}: kecamatan tidak cocok dengan wilayah administratif.` });
      }
    }
    const api = `https://api.github.com/repos/${settings.repository}`;
    const baseRef = await githubJson<GitRef>(`${api}/git/ref/heads/main`, token);
    const baseSha = baseRef.object.sha;
    const baseCommit = await githubJson<GitCommitBase>(`${api}/git/commits/${baseSha}`, token);
    const basePlaces = await currentPlaces(settings.repository, token, baseSha);
    const currentIds = new Set(basePlaces.map((place) => place.id));
    const nextIds = new Set(ids);
    const removed = [...currentIds].filter((id) => !nextIds.has(id));
    if (removed.length) return json(res, 422, { error: `Penghapusan entri tidak diizinkan lewat admin: ${removed.join(", ")}` });

    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const branch = `admin/data-rujukan-${date}-${randomBytes(4).toString("hex")}`;
    const contents = `${JSON.stringify(places, null, 2)}\n`;
    const blob = await githubJson<GitBlob>(`${api}/git/blobs`, token, {
      method: "POST",
      body: JSON.stringify({ content: Buffer.from(contents).toString("base64"), encoding: "base64" }),
    });
    const tree = await githubJson<GitTree>(`${api}/git/trees`, token, {
      method: "POST",
      body: JSON.stringify({
        base_tree: baseCommit.tree.sha,
        tree: [{ path: "src/data/places.reference.json", mode: "100644", type: "blob", sha: blob.sha }],
      }),
    });
    const commit = await githubJson<GitCommit>(`${api}/git/commits`, token, {
      method: "POST",
      body: JSON.stringify({
        message: `data: usulkan pembaruan katalog rujukan (${date})`,
        tree: tree.sha,
        parents: [baseSha],
      }),
    });
    await githubJson(`${api}/git/refs`, token, {
      method: "POST",
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
    });
    const changed = places.filter((place) => {
      const old = basePlaces.find((candidate) => candidate.id === place.id);
      return !old || JSON.stringify(old) !== JSON.stringify(place);
    }).length;
    const pull = await githubJson<Pull>(`${api}/pulls`, token, {
      method: "POST",
      body: JSON.stringify({
        title: `Usulan pembaruan data tempat — ${date}`,
        head: branch,
        base: "main",
        body: [
          `Usulan dibuat melalui admin privat oleh @${user.login}.`,
          "",
          `- Jumlah entri: ${places.length}`,
          `- Entri baru/berubah: ${changed}`,
          "- Status tetap data rujukan; pemeriksaan manusia diperlukan sebelum merge.",
          "- Jam, harga, alamat, koordinat, foto, dan sumber perlu diperiksa sesuai bukti yang dilampirkan.",
        ].join("\n"),
      }),
    });
    return json(res, 201, { number: pull.number, url: pull.html_url });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Data tidak lolos validasi skema." :
      error instanceof Error && error.message === "Ukuran data melebihi batas." ? error.message :
      "Usulan tidak berhasil dibuat. Periksa koneksi GitHub dan izin repo, lalu coba lagi.";
    return json(res, 502, { error: message });
  }
}
