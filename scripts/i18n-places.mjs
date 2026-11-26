// Round 26: which languages a category is translated into. A category for everyone: every language. One made for some
// places (its "only" list, src/places.js) and added in Round 26 or later: the languages spoken there (German cities in
// German; Europe's categories in Europe's languages; India's, the UK's and cricket's stay English, the game having no
// Hindi). Anywhere else a tile shows in English. Categories from before Round 26 keep every language.
export const PLACE_LANGS = {
  eu: ["de", "es", "fr", "it", "nl", "pt", "ru", "tr"], de: ["de"], at: ["de"], ch: ["de", "fr", "it"], es: ["es"], ad: ["es"],
  fr: ["fr"], mc: ["fr"], re: ["fr"], gp: ["fr"], mq: ["fr"], gf: ["fr"], yt: ["fr"], pm: ["fr"], bl: ["fr"], mf: ["fr"], nc: ["fr"], pf: ["fr"], wf: ["fr"],
  it: ["it"], nl: ["nl"], be: ["nl", "fr"], au: [], nz: [], gb: [], ie: [], in: [], cricket: [], us: ["es"],
  // Round 27: each new country's categories in its own language (Canada's also in French; Latin America's in Spanish)
  ca: ["fr"], br: ["pt"], pt: ["pt"], latam: ["es"], mx: ["es"], ar: ["es"], co: ["es"], cl: ["es"], pe: ["es"], jp: ["ja"], kr: ["ko"], id: ["id"]
};
export function langsFor(deck, all) {
  if (!deck.only || !deck.added) return all;
  const out = new Set();
  for (const p of deck.only) (PLACE_LANGS[p] === undefined ? all : PLACE_LANGS[p]).forEach((l) => out.add(l));
  return all.filter((l) => out.has(l));
}
