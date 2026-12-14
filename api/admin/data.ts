import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { allowed, config, getSession, githubHeaders, installationToken, json } from "./_shared";
import { referenceCandidate } from "../../src/lib/reference.schema";

export default async function data(req: IncomingMessage, res: ServerResponse) {
  try {
    const settings = config();
    const user = getSession(req, settings.sessionKey);
    if (req.method !== "GET") return json(res, 405, { error: "Metode tidak diizinkan." });
    if (!user || !allowed(user, settings)) return json(res, 401, { error: "Login GitHub diperlukan." });
    const token = await installationToken(settings);
    const response = await fetch(
      `https://api.github.com/repos/${settings.repository}/contents/src/data/places.reference.json?ref=main`,
      { headers: githubHeaders(token), signal: AbortSignal.timeout(15_000) },
    );
    const file = await response.json() as { content?: string; encoding?: string };
    if (!response.ok || file.encoding !== "base64" || !file.content) return json(res, 502, { error: "Katalog sumber tidak dapat dimuat dari GitHub." });
    const parsed = z.array(referenceCandidate).safeParse(JSON.parse(Buffer.from(file.content, "base64").toString("utf8")));
    if (!parsed.success) return json(res, 502, { error: "Katalog utama belum lolos validasi admin." });
    return json(res, 200, { places: parsed.data, csrf: user.csrf });
  } catch {
    return json(res, 503, { error: "Admin privat belum dikonfigurasi atau GitHub tidak dapat dijangkau." });
  }
}
