// Only generated practice keys and synthetic accounts are used. The page
// never persists, transmits or reuses tokens from the exercise.
import { Buffer } from "buffer";
import { scrypt } from "@noble/hashes/scrypt.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { hmac } from "@noble/hashes/hmac.js";
import { SignJWT, jwtVerify } from "jose";
export const randomUUID = () => crypto.randomUUID();
export const randomBytes = n => Buffer.from(crypto.getRandomValues(new Uint8Array(n)));
export const createHash = () => ({
  update: s => ({ digest: t => Buffer.from(sha256(Buffer.from(s))).toString(t) }),
});
export const createHmac = (_type, key) => ({
  update: s => ({
    digest: t => Buffer.from(hmac(sha256, Buffer.from(key), Buffer.from(s))).toString(t),
  }),
});
export const scryptSync = (p, s, n) =>
  Buffer.from(scrypt(p, s, { N: 16384, r: 8, p: 1, dkLen: n }));
export const timingSafeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
};
const bytes = k => (typeof k === "string" ? new TextEncoder().encode(k) : k);
export default {
  sign(payload, key, { subject, issuer, audience, expiresIn, algorithm }) {
    let jwt = new SignJWT(payload)
      .setProtectedHeader({ alg: algorithm, typ: "JWT" })
      .setIssuedAt()
      .setIssuer(issuer);
    if (subject) jwt = jwt.setSubject(subject);
    if (audience) jwt = jwt.setAudience(audience);
    return jwt
      .setExpirationTime(
        typeof expiresIn === "number" ? Math.floor(Date.now() / 1000) + expiresIn : expiresIn
      )
      .sign(bytes(key));
  },
  async verify(value, key, options) {
    return (await jwtVerify(value, bytes(key), options)).payload;
  },
};
