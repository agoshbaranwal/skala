// Draws og.png, the picture a plain link to the game shows (Round 21: "Put things in order", two tiles already in order
// and the next one to place), with the same drawing code as every other link's picture (api/og.mjs), so they match.
//     node scripts/make-og.mjs
import fs from "node:fs";
const { render } = await import("../api/og.mjs");
const png = await render(new URLSearchParams("k=home"));
fs.writeFileSync("og.png", png);
console.log("og.png " + (png.length / 1024).toFixed(0) + " KB");
