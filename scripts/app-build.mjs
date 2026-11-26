// Builds the iPhone or Android app with the LIVE server in it (Round 22, 14 Nov 2026: the first Android build carried
// "TRIVIW_CLOUD = null", because a build on this Mac leaves the server out on purpose, for the tests' stand-in, so the app
// had no friend games, no Call it, no Know me and no counts). The live address and public key come from .env.local
// (TRIVIW_LIVE_*); the public key is the one every web page already carries. After the app is made, the local build is
// made again, so the tests keep their stand-in.
//     node scripts/app-build.mjs android        the Play Store file (signed bundle)
//     node scripts/app-build.mjs android:apk    a test copy for a phone or the emulator
//     node scripts/app-build.mjs ios            the iPhone project, opened in Xcode
//     node scripts/app-build.mjs ios:sync       the iPhone project brought up to date, without opening Xcode (Round 26)
import fs from "node:fs";
import { execSync } from "node:child_process";
const env = {};
for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) { const i = line.indexOf("="); if (i > 0) env[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, ""); }
const url = env.TRIVIW_LIVE_SUPABASE_URL, key = env.TRIVIW_LIVE_SUPABASE_ANON_KEY;
if (!url || !key) { console.error("app-build: TRIVIW_LIVE_SUPABASE_URL and TRIVIW_LIVE_SUPABASE_ANON_KEY are needed in .env.local"); process.exit(1); }
const what = process.argv[2] || "android";
const run = (cmd, extra, cwd) => execSync(cmd, { stdio: "inherit", cwd: cwd || process.cwd(), env: Object.assign({}, process.env, extra || {}) });
const live = { TRIVIW_SUPABASE_URL: url, TRIVIW_SUPABASE_ANON_KEY: key, TRIVIW_VAPID_PUBLIC: env.TRIVIW_VAPID_PUBLIC || "", SKALA_HOME: env.SKALA_HOME || "https://playskala.vercel.app/" };
try {
  run("node scripts/build.mjs", live);
  if (!/"url":"https:\/\//.test(fs.readFileSync("site/config.js", "utf8"))) throw new Error("the app's config.js has no server");
  // Round 26: the cards' pictures load from the site, never from the download (each 6 MB costs about 1% of installs).
  fs.rmSync("site/pics", { recursive: true, force: true });
  if (what === "ios" || what === "ios:sync") { run("npx cap sync ios"); if (what === "ios") run("npx cap open ios"); }
  else { run("npx cap sync android"); run("./gradlew " + (what === "android:apk" ? "assembleDebug" : "bundleRelease"), {}, "android"); }
} finally {
  run("node scripts/build.mjs"); // back to the local build, with the tests' stand-in
}
console.log("app-build: done (" + what + "), with the live server");
