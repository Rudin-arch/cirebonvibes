import type { IncomingMessage, ServerResponse } from "node:http";
import { config, createOAuthState, json, redirect } from "./_shared";

export default function login(req: IncomingMessage, res: ServerResponse) {
  try {
    const settings = config();
    if (req.method !== "GET") return json(res, 405, { error: "Metode tidak diizinkan." });
    const state = createOAuthState(settings.sessionKey);
    const callback = `${settings.adminOrigin}/api/admin/callback`;
    const target = new URL("https://github.com/login/oauth/authorize");
    target.searchParams.set("client_id", settings.clientId);
    target.searchParams.set("redirect_uri", callback);
    target.searchParams.set("scope", "read:user");
    target.searchParams.set("state", state.value);
    target.searchParams.set("allow_signup", "false");
    redirect(res, target.toString(), [state.cookie]);
  } catch {
    json(res, 503, { error: "Login admin privat belum dikonfigurasi." });
  }
}
