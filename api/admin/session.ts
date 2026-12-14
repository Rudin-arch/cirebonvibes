import type { IncomingMessage, ServerResponse } from "node:http";
import { allowed, config, getSession, json } from "./_shared";

export default function session(req: IncomingMessage, res: ServerResponse) {
  try {
    const settings = config();
    const current = getSession(req, settings.sessionKey);
    if (req.method !== "GET") return json(res, 405, { error: "Metode tidak diizinkan." });
    if (!current || !allowed(current, settings)) return json(res, 401, { authenticated: false });
    return json(res, 200, { authenticated: true, login: current.login });
  } catch {
    return json(res, 503, { error: "Admin privat belum dikonfigurasi." });
  }
}
