import type { IncomingMessage, ServerResponse } from "node:http";
import {
  config, json, newSession, redirect, storeSession, verifyOAuthState,
  revokeGitHubToken,
} from "./_shared";

export default async function callback(req: IncomingMessage, res: ServerResponse) {
  try {
    const settings = config();
    const url = new URL(req.url ?? "/", settings.adminOrigin);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state || !verifyOAuthState(req, state, settings.sessionKey)) {
      return json(res, 403, { error: "Sesi login tidak valid atau kedaluwarsa. Coba login kembali." });
    }
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: settings.clientId,
        client_secret: settings.clientSecret,
        code,
        redirect_uri: `${settings.adminOrigin}/api/admin/callback`,
        state,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const tokenData = await tokenResponse.json() as { access_token?: string; scope?: string; error?: string };
    if (!tokenResponse.ok || !tokenData.access_token) {
      return json(res, 401, { error: "GitHub tidak menyelesaikan login." });
    }
    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${tokenData.access_token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Cirebon-Vibes-Private-Admin",
      },
      signal: AbortSignal.timeout(15_000),
    });
    const user = await userResponse.json() as { login?: string };
    if (!userResponse.ok || !user.login || user.login.toLowerCase() !== settings.allowedLogin) {
      await revokeGitHubToken(tokenData.access_token, settings).catch(() => undefined);
      return json(res, 403, { error: "Akun GitHub ini tidak diizinkan mengelola katalog." });
    }
    storeSession(res, newSession(tokenData.access_token, user.login), settings.sessionKey);
    redirect(res, `${settings.adminOrigin}/admin/`);
  } catch {
    json(res, 503, { error: "Login gagal. Periksa konfigurasi admin dan coba kembali." });
  }
}
