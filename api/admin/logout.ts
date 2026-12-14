import type { IncomingMessage, ServerResponse } from "node:http";
import { allowed, clearSession, config, getSession, json, requestOrigin, revokeGitHubToken, validCsrf } from "./_shared";

export default async function logout(req: IncomingMessage, res: ServerResponse) {
  try {
    const settings = config();
    const user = getSession(req, settings.sessionKey);
    if (req.method !== "POST") return json(res, 405, { error: "Metode tidak diizinkan." });
    if (!user || !allowed(user, settings)) {
      clearSession(res);
      return json(res, 200, { authenticated: false });
    }
    if (!requestOrigin(req, settings) || !validCsrf(req, user)) return json(res, 403, { error: "Permintaan tidak valid." });
    clearSession(res);
    await revokeGitHubToken(user.token, settings).catch(() => undefined);
    return json(res, 200, { authenticated: false });
  } catch {
    return json(res, 503, { error: "Admin privat belum dikonfigurasi." });
  }
}
