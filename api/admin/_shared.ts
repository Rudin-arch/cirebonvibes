import { createCipheriv, createDecipheriv, createHmac, createPrivateKey, createSign, randomBytes, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

const sessionCookie = "__Host-cirebon-admin";
const stateCookie = "__Host-cirebon-oauth-state";
const sessionSeconds = 8 * 60 * 60;
const stateSeconds = 10 * 60;

export type AdminConfig = {
  clientId: string;
  clientSecret: string;
  appId: string;
  appPrivateKey: string;
  installationId: string;
  sessionKey: Buffer;
  adminOrigin: string;
  allowedLogin: string;
  repository: string;
};
export type AdminSession = { token: string; login: string; csrf: string; expires: number };

export function config(): AdminConfig {
  const {
    GITHUB_OAUTH_CLIENT_ID,
    GITHUB_OAUTH_CLIENT_SECRET,
    GITHUB_APP_ID,
    GITHUB_APP_PRIVATE_KEY,
    GITHUB_APP_INSTALLATION_ID,
    ADMIN_SESSION_KEY,
    ADMIN_ORIGIN,
    ADMIN_GITHUB_LOGIN,
    GITHUB_REPOSITORY,
  } = process.env;
  if (!GITHUB_OAUTH_CLIENT_ID || !GITHUB_OAUTH_CLIENT_SECRET || !GITHUB_APP_ID ||
      !GITHUB_APP_PRIVATE_KEY || !GITHUB_APP_INSTALLATION_ID || !ADMIN_SESSION_KEY ||
      !ADMIN_ORIGIN || !ADMIN_GITHUB_LOGIN || !GITHUB_REPOSITORY) {
    throw new Error("Admin privat belum dikonfigurasi.");
  }
  const key = Buffer.from(ADMIN_SESSION_KEY, "base64url");
  const origin = new URL(ADMIN_ORIGIN);
  const appPrivateKey = GITHUB_APP_PRIVATE_KEY.replaceAll("\\n", "\n");
  if (key.length !== 32 || origin.protocol !== "https:" || origin.origin !== ADMIN_ORIGIN ||
      !/^[\w.-]+\/[\w.-]+$/.test(GITHUB_REPOSITORY)) {
    throw new Error("Konfigurasi admin privat tidak valid.");
  }
  createPrivateKey(appPrivateKey);
  return {
    clientId: GITHUB_OAUTH_CLIENT_ID,
    clientSecret: GITHUB_OAUTH_CLIENT_SECRET,
    appId: GITHUB_APP_ID,
    appPrivateKey,
    installationId: GITHUB_APP_INSTALLATION_ID,
    sessionKey: key,
    adminOrigin: origin.origin,
    allowedLogin: ADMIN_GITHUB_LOGIN.toLowerCase(),
    repository: GITHUB_REPOSITORY,
  };
}

export function json(res: ServerResponse, status: number, value: unknown) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, private",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  res.end(JSON.stringify(value));
}

export function redirect(res: ServerResponse, location: string, cookies: string[] = []) {
  const headers: Record<string, string | string[]> = {
    Location: location,
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  };
  if (cookies.length) headers["Set-Cookie"] = cookies;
  res.writeHead(302, headers);
  res.end();
}

export function cookie(req: IncomingMessage, name: string): string | null {
  const header = req.headers.cookie ?? "";
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index >= 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

function mac(key: Buffer, value: string) {
  return createHmac("sha256", key).update(value).digest();
}
function same(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}
function signed(value: unknown, key: Buffer) {
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${payload}.${mac(key, payload).toString("base64url")}`;
}
function unsign<T>(value: string, key: Buffer): T | null {
  const [payload, signature, extra] = value.split(".");
  if (!payload || !signature || extra) return null;
  const expected = mac(key, payload);
  let actual: Buffer;
  try { actual = Buffer.from(signature, "base64url"); } catch { return null; }
  if (!same(expected, actual)) return null;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T; } catch { return null; }
}
function cookieValue(name: string, value: string, maxAge: number) {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
function clearCookie(name: string) {
  return `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

export function createOAuthState(key: Buffer) {
  const value = randomBytes(24).toString("base64url");
  const expires = Date.now() + stateSeconds * 1000;
  return { value, cookie: cookieValue(stateCookie, signed({ value, expires }, key), stateSeconds) };
}
export function verifyOAuthState(req: IncomingMessage, state: string, key: Buffer) {
  const raw = cookie(req, stateCookie);
  if (!raw) return false;
  const payload = unsign<{ value: string; expires: number }>(raw, key);
  return !!payload && payload.expires > Date.now() && payload.value === state;
}

export function storeSession(res: ServerResponse, session: AdminSession, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  const value = [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
  res.setHeader("Set-Cookie", [
    cookieValue(sessionCookie, value, sessionSeconds),
    clearCookie(stateCookie),
  ]);
}
export function clearSession(res: ServerResponse) {
  res.setHeader("Set-Cookie", [clearCookie(sessionCookie), clearCookie(stateCookie)]);
}
export function getSession(req: IncomingMessage, key: Buffer): AdminSession | null {
  const raw = cookie(req, sessionCookie);
  if (!raw) return null;
  try {
    const parts = raw.split(".");
    if (parts.length !== 3) return null;
    const [iv, tag, encrypted] = parts.map((part) => Buffer.from(part, "base64url"));
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const value = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
    const session = JSON.parse(value) as AdminSession;
    return session.expires > Date.now() ? session : null;
  } catch {
    return null;
  }
}
export function newSession(token: string, login: string): AdminSession {
  return { token, login, csrf: randomBytes(32).toString("base64url"), expires: Date.now() + sessionSeconds * 1000 };
}
export function allowed(session: AdminSession, settings: AdminConfig) {
  return session.login.toLowerCase() === settings.allowedLogin;
}
export function requestOrigin(req: IncomingMessage, settings: AdminConfig) {
  return req.headers.origin === settings.adminOrigin;
}
export function validCsrf(req: IncomingMessage, session: AdminSession) {
  const value = req.headers["x-csrf-token"];
  return typeof value === "string" && same(Buffer.from(value), Buffer.from(session.csrf));
}
export async function body(req: IncomingMessage, limit = 2_000_000): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > limit) throw new Error("Ukuran data melebihi batas.");
    chunks.push(Buffer.from(part));
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw new Error("Isi permintaan bukan JSON yang valid."); }
}
export function githubHeaders(token: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Cirebon-Vibes-Private-Admin",
  };
}
export async function installationToken(settings: AdminConfig) {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({ iat: now - 30, exp: now + 540, iss: settings.appId })}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const jwt = `${unsigned}.${signer.sign(settings.appPrivateKey).toString("base64url")}`;
  const repositoryName = settings.repository.split("/")[1];
  const response = await fetch(`https://api.github.com/app/installations/${settings.installationId}/access_tokens`, {
    method: "POST",
    headers: githubHeaders(jwt),
    body: JSON.stringify({
      repositories: [repositoryName],
      permissions: { contents: "write", pull_requests: "write" },
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const result = await response.json() as { token?: string };
  if (!response.ok || !result.token) throw new Error("Izin GitHub App belum tersedia untuk repository ini.");
  return result.token;
}
export async function revokeGitHubToken(token: string, settings: AdminConfig) {
  await fetch(`https://api.github.com/applications/${settings.clientId}/grant`, {
    method: "DELETE",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Basic ${Buffer.from(`${settings.clientId}:${settings.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Cirebon-Vibes-Private-Admin",
    },
    body: JSON.stringify({ access_token: token }),
    signal: AbortSignal.timeout(10_000),
  });
}
export async function githubJson<T>(url: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { ...githubHeaders(token), ...init.headers },
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`GitHub API menolak permintaan (${response.status}).`);
  return data as T;
}
export function clearStateCookie() {
  return clearCookie(stateCookie);
}
