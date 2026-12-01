/**
 * At-rest protection for the OAuth store (see ./oauth-server.ts, ../persistence/postgres.ts).
 *
 *  - Bearer secrets (access/refresh tokens, authorization codes) are stored and looked up by
 *    `sha256hex(token)` only: a leaked table row can't be replayed.
 *  - The wrapped Webcake credential (ljwt, wsid) is AES-256-GCM encrypted under
 *    WEBCAKE_TOKEN_KEY (base64 of 32 bytes) as `enc:v1:` + base64(iv(12) | tag(16) | ciphertext).
 *    A value without the prefix is legacy plaintext and passes through unchanged; with no key
 *    set, new values are stored as plaintext too, so a deploy works before the secret exists.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export const ENC_PREFIX = "enc:v1:";

export const sha256hex = (s: string) => createHash("sha256").update(s).digest("hex");

/** Decode WEBCAKE_TOKEN_KEY. Unset → null; anything but canonical base64 of 32 bytes throws. */
export function parseTokenKey(raw: string | undefined): Buffer | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  const k = Buffer.from(s, "base64");
  // Buffer.from silently skips junk, so require a canonical round trip, not just the length.
  if (k.length !== 32 || k.toString("base64") !== s) {
    throw new Error("WEBCAKE_TOKEN_KEY must be base64 of exactly 32 bytes (openssl rand -base64 32)");
  }
  return k;
}

let key: Buffer | null | undefined;
const tokenKey = () => (key === undefined ? (key = parseTokenKey(process.env.WEBCAKE_TOKEN_KEY)) : key);

/** Throws on a malformed WEBCAKE_TOKEN_KEY — call at startup so a bad secret fails loudly. */
export const hasTokenKey = () => !!tokenKey();

/** Encrypt a credential for storage; "" and no-key pass through as plaintext. */
export function sealCred(v: string, k: Buffer | null = tokenKey()): string {
  if (!k || !v) return v;
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", k, iv);
  const ct = Buffer.concat([c.update(v, "utf8"), c.final()]);
  return ENC_PREFIX + Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64");
}

/** Decrypt a stored credential; a value without the prefix is legacy plaintext. */
export function openCred(v: string, k: Buffer | null = tokenKey()): string {
  if (!v || !v.startsWith(ENC_PREFIX)) return v;
  if (!k) throw new Error("stored credential is encrypted but WEBCAKE_TOKEN_KEY is not set");
  const b = Buffer.from(v.slice(ENC_PREFIX.length), "base64");
  const d = createDecipheriv("aes-256-gcm", k, b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}
