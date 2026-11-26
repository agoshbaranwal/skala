// Writes the time-zone → country table inside src/places.js from the system's zone.tab (IANA) plus the old zone names
// browsers still report (ICU gives Asia/Calcutta for Kolkata, Europe/Kiev for Kyiv). Run when the tz data changes:
//   node scripts/places-gen.mjs
import fs from "node:fs";
const tab = fs.readFileSync("/usr/share/zoneinfo/zone.tab", "utf8").split("\n").filter((l) => l && l[0] !== "#").map((l) => l.split("\t"));
const map = new Map(tab.map(([cc, , z]) => [z, cc.toLowerCase()]));
const OLD = { "Africa/Asmera": "er", "America/Buenos_Aires": "ar", "America/Catamarca": "ar", "America/Coral_Harbour": "ca", "America/Cordoba": "ar",
  "America/Godthab": "gl", "America/Indianapolis": "us", "America/Jujuy": "ar", "America/Louisville": "us", "America/Mendoza": "ar", "Asia/Calcutta": "in",
  "Asia/Katmandu": "np", "Asia/Rangoon": "mm", "Asia/Saigon": "vn", "Atlantic/Faeroe": "fo", "Europe/Kiev": "ua", "Pacific/Enderbury": "ki",
  "Pacific/Ponape": "fm", "Pacific/Truk": "fm", "Europe/Belfast": "gb", "Asia/Ulan_Bator": "mn", "Asia/Chongqing": "cn", "Asia/Harbin": "cn",
  "Asia/Kashgar": "cn", "Asia/Tel_Aviv": "il", "Australia/ACT": "au", "Australia/NSW": "au", "Australia/Canberra": "au", "Europe/Nicosia": "cy" };
for (const [z, cc] of Object.entries(OLD)) if (!map.has(z)) map.set(z, cc);
for (const z of Intl.supportedValuesOf("timeZone")) if (!map.has(z)) { console.error("no country for " + z); process.exit(1); }
const areas = {};
for (const [z, cc] of [...map].sort()) { const i = z.indexOf("/"), a = z.slice(0, i), c = z.slice(i + 1); (areas[a] = areas[a] || []).push(c + ":" + cc); }
const data = "  const ZONES = {\n" + Object.entries(areas).map(([a, l]) => "    " + a + ": " + JSON.stringify(l.join(","))).join(",\n") + "\n  };";
const p = "src/places.js", s = fs.readFileSync(p, "utf8");
fs.writeFileSync(p, s.replace(/  const ZONES = \{[\s\S]*?\};/, data));
console.log(map.size + " zones, " + new Set(map.values()).size + " countries");
