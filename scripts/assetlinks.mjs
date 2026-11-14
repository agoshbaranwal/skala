// Proves to Android that the Play app and the site are the same owner's, so Skala links open the app (Round 21: the
// app is a Capacitor app; its link filter is in android/app/src/main/AndroidManifest.xml). Run with the SHA-256 fingerprints from Play Console > App integrity (the app signing
// key) and from your upload key:  node scripts/assetlinks.mjs AA:BB:... CC:DD:...
import fs from "node:fs";
const prints = process.argv.slice(2).map((p) => p.trim().toUpperCase()).filter((p) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(p));
if (!prints.length) { console.error("give one or more SHA-256 fingerprints like AA:BB:...(32 pairs)"); process.exit(1); }
const pkg = JSON.parse(fs.readFileSync("capacitor.config.json", "utf8")).appId;
fs.mkdirSync(".well-known", { recursive: true });
fs.writeFileSync(".well-known/assetlinks.json", JSON.stringify([{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: prints } }], null, 2) + "\n");
console.log("wrote .well-known/assetlinks.json for " + pkg + " with " + prints.length + " key(s); build and deploy to publish it");
