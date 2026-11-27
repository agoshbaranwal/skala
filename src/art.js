/* Skala — the drawings: one bold picture per category and per way to play (his ruling: a category
 * card is a name and one big drawing). Drawn by hand for this game, 64 x 64, in four inks the card
 * sets: m main, d shade, a accent, i ink; with s on the end for a line instead of a fill. */
(function (root) {
  "use strict";
  // Each category's icon (Phosphor, src/icons.js) sits in the middle of the 64 grid at 62% of it: smaller than the
  // old full-size drawings (his note, 10 Nov 2026: "The current icons for categories are a bit too big").
  const ICONS = root.TriviwIcons || {};
  const A = {
    // The ways to play and the friends' games keep their own drawings; every category is an icon (src/icons.js).
    settle: '<rect class="a" x="22" y="10" width="20" height="50" rx="4"/><rect class="m" x="2" y="26" width="20" height="34" rx="4"/><rect class="m" x="42" y="36" width="20" height="24" rx="4"/><circle class="i" cx="32" cy="22" r="4"/><circle class="i" cx="12" cy="37" r="3.400"/><circle class="i" cx="52" cy="46" r="3.400"/>',
    knowme: '<path class="m" d="M32 57S6 42 6 22C6 12 14 6 22 6c5 0 8 3 10 7 2-4 5-7 10-7 8 0 16 6 16 16 0 20-26 35-26 35z"/><path class="is2" d="M24 23c0-5 4-8 8-8s8 3 8 7c0 7-8 7-8 13"/><circle class="i" cx="32" cy="43" r="3"/>',
    classic: '<path class="ms4" d="M12 60V48c0-10 40-4 40-14s-40-4-40-14V8"/><rect class="a" x="28" y="26" width="30" height="15" rx="5"/><rect class="m" x="2" y="10" width="30" height="15" rx="5"/><rect class="m" x="6" y="42" width="30" height="15" rx="5"/>',
    rush: '<rect class="m" x="28" y="3" width="11" height="7" rx="2.500"/><circle class="m" cx="35" cy="36" r="24"/><path class="a" d="M35 18a18 18 0 1 1-12.700 5.300L35 36z"/><circle class="i" cx="35" cy="36" r="3.200"/><path class="ms" d="M3 24h9M1 36h7M3 48h9"/>',
    // Round 27's ways to play, alone: four tiles in order against the clock; three hearts; four groups; one real number of four.
    fastest: '<rect class="m" x="6" y="6" width="38" height="11" rx="4"/><rect class="m" x="6" y="20" width="30" height="11" rx="4"/><rect class="m" x="6" y="34" width="22" height="11" rx="4"/><rect class="m" x="6" y="48" width="14" height="11" rx="4"/><path class="a" d="M50 6L38 34h9l-4 24 15-30h-9z"/>',
    survival: '<path class="m" d="M32 58S6 43 6 23C6 13 13 7 21 7c5 0 9 3 11 7 2-4 6-7 11-7 8 0 15 6 15 16 0 20-26 35-26 35z"/><path class="a" d="M32 47s-14-8-14-19c0-5 4-9 8-9 3 0 5 2 6 4 1-2 3-4 6-4 4 0 8 4 8 9 0 11-14 19-14 19z"/>',
    groups: '<rect class="m" x="5" y="5" width="25" height="25" rx="6"/><rect class="a" x="34" y="5" width="25" height="25" rx="6"/><rect class="a" x="5" y="34" width="25" height="25" rx="6"/><rect class="m" x="34" y="34" width="25" height="25" rx="6"/>',
    real: '<rect class="m" x="4" y="8" width="38" height="30" rx="7"/><path class="is2" d="M14 23h18"/><circle class="a" cx="42" cy="42" r="15"/><path class="is2" d="M35 42l5 5 9-10"/>',
    higher: '<rect class="m" x="4" y="28" width="26" height="32" rx="7"/><rect class="a" x="34" y="14" width="26" height="46" rx="7"/><path class="is2" d="M47 48V27M39 34l8-8 8 8"/>'
  };
  function art(id, size) {
    const span = document.createElement("span");
    span.className = "ru-art";
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = '<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '">' + (A[id] || A.mix) + "</svg>";
    return span;
  }
  /* Each category's own colours (his note, 9 Nov 2026: "the categories should also have some personality and should
   * not mix with each other"): the window behind the drawing, the drawing's main ink, its accent, and a pattern.
   * [window, main, accent, pattern, shade?, ink?]. Chosen against the subject: gold and green for money, deep navy
   * for the sea, a sky for what's tall. Used everywhere a category appears. */
  const SK = {
    // Sport (10 Nov 2026): the medal, the ball and arrow of a transfer, bat and ball, the basketball, racket and ball, the chequered flag.
    olympics: ["#0B6FD6", "#FFD23F", "#FFFFFF", "rays"],
    transfers: ["#3A1C71", "#FFFFFF", "#FFD23F", "stripes"],
    cricketruns: ["#00796B", "#FFE0A3", "#E53935", "grid"],
    nbapoints: ["#1D2B5E", "#FF8A2B", "#FFFFFF", "checks"],
    tennisprize: ["#C8562B", "#FFFFFF", "#DFFF4F", "grid"],
    f1points: ["#D50000", "#FFFFFF", "#17122B", "stripes"],
    boxoffice: ["#1F2A44", "#FFF8EC", "#E53935", "rays"],
    networth: ["#0E9F6E", "#FFF4D6", "#F5B301", "dots"],
    price: ["#EC2E8C", "#FFFFFF", "#FFD23F", "stripes"],
    area: ["#E3C187", "#FFFDF2", "#D32F2F", "grid"],
    depth: ["#0B3C73", "#FFD23F", "#7FD1FF", "waves"],
    distance: ["#B5CC2E", "#FFFFFF", "#D32F2F", "dots"],
    elevation: ["#5B7FDB", "#FFFFFF", "#FFD23F", "zig"],
    height: ["#35B2EC", "#FFFFFF", "#FFD23F", "grid"],
    weight: ["#455A64", "#ECEFF1", "#FFB300", "stripes"],
    animalweight: ["#F2A65A", "#6B4A2F", "#FFD9A8", "dots"],
    horsepower: ["#8E1B2F", "#FFD23F", "#FFFFFF", "checks"],
    lifespan: ["#5DAE3B", "#F1FFE3", "#FFD23F", "bubbles"],
    melting: ["#37B6C9", "#F06292", "#FFE0A8", "waves"],
    pregnancy: ["#F0A1BC", "#FFFFFF", "#D81B60", "dots"],
    rivers: ["#16735F", "#8FE0FF", "#FFD23F", "zig"],
    space: ["#1A1147", "#FFB74D", "#7FD1FF", "stars"],
    speed: ["#FF6D00", "#FFFFFF", "#FFE082", "stripes"],
    temperature: ["#E53935", "#FFFFFF", "#FFD23F", "rays"],
    books: ["#6D4C41", "#FFF8E1", "#FFB300", "stripes"],
    birthdays: ["#26AFC0", "#FFFFFF", "#FFD23F", "dots"],
    films: ["#F5B700", "#17122B", "#FFFFFF", "checks"],
    songs: ["#D81B60", "#FFFFFF", "#FFD23F", "bubbles"],
    inventions: ["#283593", "#FFF59D", "#FF8F00", "rays"],
    landmarks: ["#C9552B", "#FFF3E0", "#FFD23F", "zig"],
    videogames: ["#7B1FA2", "#FFFFFF", "#F44336", "grid"],
    albumsales: ["#FFAB91", "#17122B", "#FFD23F", "dots"],
    gamesales: ["#1E88E5", "#FFFFFF", "#FFD23F", "checks"],
    followers: ["#B5179E", "#FFFFFF", "#FFC2DD", "bubbles"],
    streams: ["#00A84A", "#FFFFFF", "#1A1147", "stripes"],
    population: ["#00897B", "#FFFFFF", "#FFD23F", "dots"],
    stadiums: ["#2E7D32", "#FFFFFF", "#FFD23F", "stripes"],
    founded: ["#FFA000", "#FFFFFF", "#C62828", "grid"],
    caffeine: ["#4E342E", "#FFF8E1", "#A1887F", "bubbles"],
    calories: ["#E2513A", "#FFF3D6", "#FFC46B", "dots"],
    duration: ["#5E35B1", "#FFFFFF", "#FFCA28", "stripes"],
    preptime: ["#AFB42B", "#FFFFFF", "#E53935", "checks"],
    sugar: ["#CDA8F0", "#D7A86E", "#FF4081", "bubbles"],
    water: ["#29B6F6", "#FFFFFF", "#0277BD", "waves"],
    // Round 9, Stage 2: the four fan packs and the new worldwide categories, each its own colour.
    worldcupgoals: ["#8A1538", "#FFD23F", "#FFFFFF", "dots"],
    clubfollowers: ["#1565C0", "#FFFFFF", "#FFD23F", "dots"],
    clubsfounded: ["#5D4037", "#FFD23F", "#FFFFFF", "dots"],
    cricketgrounds: ["#33691E", "#FFFFFF", "#FFD23F", "dots"],
    iplruns: ["#F57C00", "#FFFFFF", "#17122B", "dots"],
    iplauction: ["#4A148C", "#FFD23F", "#FFFFFF", "dots"],
    bollywoodstars: ["#C2185B", "#FFD23F", "#FFFFFF", "dots"],
    bollywoodviews: ["#E65100", "#FFFFFF", "#FFD23F", "dots"],
    bollywoodyears: ["#6A1B9A", "#FFFFFF", "#FFD23F", "dots"],
    indiabox: ["#B71C1C", "#FFE0A3", "#FFFFFF", "dots"],
    kpopdebut: ["#EC407A", "#FFFFFF", "#FFD23F", "dots"],
    kpopfollowers: ["#7C4DFF", "#FFFFFF", "#FFD23F", "dots"],
    kpopviews: ["#00838F", "#FFFFFF", "#FFD23F", "dots"],
    mvviews: ["#263238", "#FF5252", "#FFFFFF", "dots"],
    pokemon: ["#F9A825", "#17122B", "#FFFFFF", "dots"],
    tours: ["#3949AB", "#FFD23F", "#FFFFFF", "dots"],
    ytsubs: ["#D32F2F", "#FFFFFF", "#FFD23F", "dots"],
    // Round 26: categories for where you are.
    grounds: ["#1B5E20", "#FFFFFF", "#FFD23F", "stripes"], uclfinals: ["#0D1B4C", "#FFFFFF", "#7FD1FF", "stars"],
    eurovision: ["#6A1B9A", "#FFFFFF", "#FFD23F", "rays"], tvuk: ["#1E3A8A", "#FFFFFF", "#EF4444", "grid"], tvde: ["#1F2937", "#FFFFFF", "#FACC15", "grid"],
    islands: ["#0E7490", "#FEF3C7", "#FFD23F", "waves"], airports: ["#2563EB", "#FFFFFF", "#FFD23F", "dots"],
    citiesde: ["#374151", "#FFFFFF", "#FACC15", "grid"], citieses: ["#B91C1C", "#FFFFFF", "#FACC15", "grid"], citiesfr: ["#1E40AF", "#FFFFFF", "#EF4444", "grid"],
    citiesit: ["#15803D", "#FFFFFF", "#FCA5A5", "grid"], citiesnl: ["#C2410C", "#FFFFFF", "#BFDBFE", "grid"], citiesin: ["#C2410C", "#FFFFFF", "#BBF7D0", "grid"],
    pricesde: ["#0F766E", "#FFFFFF", "#FFD23F", "stripes"], priceses: ["#9D174D", "#FFFFFF", "#FFD23F", "stripes"], pricesgb: ["#7C2D12", "#FFFFFF", "#FFD23F", "stripes"],
    pricein: ["#0F766E", "#FFFFFF", "#FFD23F", "stripes"], carbike: ["#991B1B", "#FFFFFF", "#FFD23F", "checks"], hillstations: ["#166534", "#FFFFFF", "#BBF7D0", "zig"],
    tallin: ["#6D28D9", "#FFFFFF", "#FFD23F", "grid"], landmarksin: ["#9A3412", "#FFF7ED", "#FFD23F", "zig"], brandsin: ["#1D4ED8", "#FFFFFF", "#FDBA74", "dots"],
    brandsde: ["#18181B", "#FFFFFF", "#EF4444", "dots"], tvepisodes: ["#7E22CE", "#FFFFFF", "#FDE047", "grid"], trains: ["#1E3A8A", "#FFFFFF", "#F59E0B", "stripes"],
    wickets: ["#065F46", "#FFE0A3", "#E53935", "grid"]
  };
  Object.keys(ICONS).forEach((k) => { A[k] = ICONS[k].replace('transform="scale(.25)"', 'transform="translate(12.16 12.16) scale(.155)"'); });
  /* Round 27's categories: each takes its older sibling's drawing (a city, a price tag, a shop front, a screen, a ground,
   * an island, a mountain, a plane, a rocket, a map) on a window colour of its own. [sibling, window colour] */
  const LIKE = {
    citiesau: ["citiesin", "#0E7490"], citiesbr: ["citiesin", "#15803D"], citiesca: ["citiesin", "#B91C1C"], citiesid: ["citiesin", "#C2410C"],
    citiesjp: ["citiesin", "#BE123C"], citieskr: ["citiesin", "#1D4ED8"], citiesmx: ["citiesin", "#047857"], citiesus: ["citiesin", "#1E3A8A"],
    pricesat: ["pricesgb", "#B91C1C"], pricesau: ["pricesgb", "#B45309"], pricesbe: ["pricesgb", "#A16207"], pricesbr: ["pricesgb", "#CA8A04"],
    pricesca: ["pricesgb", "#0F766E"], pricesch: ["pricesgb", "#DC2626"], pricesfr: ["pricesgb", "#0F766E"], pricesid: ["pricesgb", "#BE185D"],
    pricesit: ["pricesgb", "#B45309"], pricesjp: ["pricesgb", "#4338CA"], priceskr: ["pricesgb", "#BE185D"], pricesmx: ["pricesgb", "#B91C1C"], pricesnl: ["pricesgb", "#B45309"],
    brandses: ["brandsde", "#CA8A04"], brandsfr: ["brandsde", "#9F1239"], brandsgb: ["brandsde", "#0F766E"], brandsid: ["brandsde", "#0E7490"],
    brandsit: ["brandsde", "#7C2D12"], brandsjp: ["brandsde", "#0F766E"], brandskr: ["brandsde", "#059669"], brandsnl: ["brandsde", "#6D28D9"], brandsus: ["brandsde", "#9A3412"],
    tvus: ["tvuk", "#0369A1"], kdramas: ["tvuk", "#9D174D"], novelas: ["tvuk", "#DB2777"], telenovelas: ["tvuk", "#BE185D"], anime: ["tvuk", "#7C3AED"],
    groundsau: ["grounds", "#15803D"], groundslatam: ["grounds", "#1E40AF"], clubsbr: ["clubsfounded", "#1E3A8A"],
    bigmac: ["price", "#854D0E"], chains: ["calories", "#E11D48"], spotifyfollowers: ["streams", "#3F6212"], spotifylisteners: ["streams", "#0D9488"],
    bandsformed: ["songs", "#581C87"], starsborn: ["birthdays", "#86198F"], oscarsfirst: ["boxoffice", "#881337"],
    islandsid: ["islands", "#0369A1"], mountainseu: ["elevation", "#1D4ED8"], airportsin: ["airports", "#0369A1"], isro: ["space", "#1E1B4B"], statesin: ["area", "#A21CAF"],
    protein: ["calories", "#78350F"], firstsale: ["founded", "#831843"], intlgoals: ["worldcupgoals", "#14532D"], whenhappened: ["inventions", "#3730A3"], dogs: ["weight", "#92400E"], filmdebut: ["birthdays", "#701A75"], grammys: ["streams", "#6B21A8"]
  };
  Object.keys(LIKE).forEach((k) => {
    const [sib, col] = LIKE[k];
    if (!A[k] && A[sib]) A[k] = A[sib];
    if (!SK[k]) SK[k] = [col].concat((SK[sib] || ["#3B22B0", "#FFFFFF", "#FFD23F", "dots"]).slice(1));
  });
  function skin(id) {
    const k = SK[id] || ["#3B22B0", "#FFFFFF", "#FFD23F", "dots"];
    return { p: k[3], css: "--cc:" + k[0] + ";--am:" + k[1] + ";--aa:" + k[2] + (k[4] ? ";--ad:" + k[4] : "") + (k[5] ? ";--ai:" + k[5] : "") };
  }
  root.TriviwArt = { art: art, has: (id) => !!A[id], skin: skin, skins: SK, paths: A };
})(typeof window !== "undefined" ? window : globalThis);
