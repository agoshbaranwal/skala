// An empty Web Push with VAPID (RFC 8292): a short ES256-signed token says who is sending;
// with no payload there is nothing to encrypt. Standard Web Crypto only, so it runs the same
// in Supabase's Edge runtime and in Node (test/remind.test.mjs).
const enc = (s) => new TextEncoder().encode(s);
const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uText = (s) => b64u(enc(s));

export async function vapidAuth(endpoint, subject, publicKey, privateJwk, now) {
  const aud = new URL(endpoint).origin;
  const exp = Math.floor((now || Date.now()) / 1000) + 12 * 3600;
  const unsigned = b64uText(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + b64uText(JSON.stringify({ aud: aud, exp: exp, sub: subject }));
  const key = await crypto.subtle.importKey("jwk", privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc(unsigned)));
  return "vapid t=" + unsigned + "." + b64u(sig) + ", k=" + publicKey;
}

export function sendEmpty(endpoint, authorization) {
  return fetch(endpoint, { method: "POST", headers: { Authorization: authorization, TTL: "3600", Urgency: "normal", "Content-Length": "0" } });
}
