// The evening reminder's signer: its token must verify against the public key, carry the push
// service's origin as audience, a subject that names the game (never a person), and expire.
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify, createPublicKey } from "node:crypto";
import { vapidAuth } from "../supabase/functions/remind/push.js";

test("a VAPID token that verifies, for the right audience, with no personal data", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pj = publicKey.export({ format: "jwk" });
  const raw = Buffer.concat([Buffer.from([4]), Buffer.from(pj.x, "base64url"), Buffer.from(pj.y, "base64url")]).toString("base64url");
  const now = Date.UTC(2026, 10, 8, 20);
  const h = await vapidAuth("https://fcm.googleapis.com/fcm/send/abc", "https://triviw.vercel.app", raw, privateKey.export({ format: "jwk" }), now);
  const m = h.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
  assert.ok(m, "header shape");
  assert.equal(m[4], raw);
  const claims = JSON.parse(Buffer.from(m[2], "base64url").toString());
  assert.equal(claims.aud, "https://fcm.googleapis.com");
  assert.equal(claims.sub, "https://triviw.vercel.app");
  assert.equal(claims.exp, now / 1000 + 12 * 3600);
  assert.ok(!/@/.test(JSON.stringify(claims)), "no email address in the token");
  // ES256 in a JWT is r||s (64 bytes); turn it into DER for Node's verifier.
  const sig = Buffer.from(m[3], "base64url");
  assert.equal(sig.length, 64);
  const der = (b) => { let i = 0; while (i < b.length - 1 && b[i] === 0) i++; b = b.subarray(i); if (b[0] & 0x80) b = Buffer.concat([Buffer.from([0]), b]); return Buffer.concat([Buffer.from([2, b.length]), b]); };
  const r = der(sig.subarray(0, 32)), s = der(sig.subarray(32));
  const seq = Buffer.concat([Buffer.from([0x30, r.length + s.length]), r, s]);
  const v = createVerify("SHA256"); v.update(m[1] + "." + m[2]);
  assert.ok(v.verify(createPublicKey({ key: pj, format: "jwk" }), seq), "signature verifies");
});
