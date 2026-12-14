import { describe, expect, it } from "vitest";
import type { IncomingMessage, ServerResponse } from "node:http";
import { generateKeyPairSync, verify } from "node:crypto";
import {
  allowed, createOAuthState, getSession, installationToken, newSession, requestOrigin, storeSession,
  validCsrf, verifyOAuthState,
} from "../../api/admin/_shared";

const key = Buffer.alloc(32, 7);
const settings = {
  clientId: "client-id",
  clientSecret: "not-used-in-test",
  appId: "123",
  appPrivateKey: "unused",
  installationId: "456",
  sessionKey: key,
  adminOrigin: "https://admin.example.test",
  allowedLogin: "rudin-arch",
  repository: "Rudin-arch/cirebonvibes",
};

describe("keamanan admin privat", () => {
  it("memverifikasi state OAuth bertanda tangan dan menolak state palsu", () => {
    const state = createOAuthState(key);
    const value = state.cookie.split(";")[0].split("=")[1];
    const req = { headers: { cookie: `__Host-cirebon-oauth-state=${value}` } } as IncomingMessage;
    expect(verifyOAuthState(req, state.value, key)).toBe(true);
    expect(verifyOAuthState(req, "state-yang-berbeda", key)).toBe(false);
    const altered = { headers: { cookie: `__Host-cirebon-oauth-state=${value.slice(0, -1)}x` } } as IncomingMessage;
    expect(verifyOAuthState(altered, state.value, key)).toBe(false);
  });

  it("mengenkripsi token GitHub dalam cookie HttpOnly dan menolak sesi kedaluwarsa", () => {
    const session = newSession("gho-secret-token", "Rudin-Arch");
    const headers = new Map<string, string | string[]>();
    const res = { setHeader: (name: string, value: string | string[]) => headers.set(name, value) } as unknown as ServerResponse;
    storeSession(res, session, key);
    const cookies = headers.get("Set-Cookie") as string[];
    const value = cookies[0].split(";")[0];
    expect(cookies[0]).toContain("HttpOnly");
    expect(cookies[0]).toContain("Secure");
    expect(value).not.toContain("gho-secret-token");
    const req = { headers: { cookie: value } } as IncomingMessage;
    expect(getSession(req, key)).toEqual(session);
    expect(getSession(req, Buffer.alloc(32, 8))).toBeNull();
    const expired = { ...session, expires: Date.now() - 1 };
    storeSession(res, expired, key);
    const expiredCookie = (headers.get("Set-Cookie") as string[])[0].split(";")[0];
    expect(getSession({ headers: { cookie: expiredCookie } } as IncomingMessage, key)).toBeNull();
  });

  it("membatasi login pada akun allowlist dan memeriksa Origin serta CSRF", () => {
    const session = newSession("token", "Rudin-Arch");
    expect(allowed(session, settings)).toBe(true);
    expect(allowed({ ...session, login: "akun-lain" }, settings)).toBe(false);
    expect(requestOrigin({ headers: { origin: settings.adminOrigin } } as IncomingMessage, settings)).toBe(true);
    expect(requestOrigin({ headers: { origin: "https://evil.example" } } as IncomingMessage, settings)).toBe(false);
    expect(validCsrf({ headers: { "x-csrf-token": session.csrf } } as unknown as IncomingMessage, session)).toBe(true);
    expect(validCsrf({ headers: { "x-csrf-token": "salah" } } as unknown as IncomingMessage, session)).toBe(false);
  });

  it("membuat token GitHub App hanya untuk satu repo dan izin minimum", async () => {
    const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const originalFetch = globalThis.fetch;
    let request: RequestInit | undefined;
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      request = init;
      return new Response(JSON.stringify({ token: "installation-token" }), { status: 201 });
    }) as typeof fetch;
    try {
      const token = await installationToken({
        ...settings,
        appPrivateKey: pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
      });
      expect(token).toBe("installation-token");
      const headers = new Headers(request?.headers);
      const jwt = headers.get("Authorization")!.replace("Bearer ", "");
      const [header, payload, signature] = jwt.split(".");
      expect(JSON.parse(Buffer.from(header, "base64url").toString()).alg).toBe("RS256");
      expect(JSON.parse(Buffer.from(payload, "base64url").toString())).toMatchObject({ iss: "123" });
      expect(verify("RSA-SHA256", Buffer.from(`${header}.${payload}`), pair.publicKey, Buffer.from(signature, "base64url"))).toBe(true);
      expect(JSON.parse(String(request?.body))).toEqual({
        repositories: ["cirebonvibes"],
        permissions: { contents: "write", pull_requests: "write" },
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
