/* Skala (once Triviw) — the screens. Needs engine.js loaded first (RankUpEngine; the engine kept
 * its first name inside, players never see it).
 *
 *   Triviw.mount(element, {      (RankUp.mount still works)
 *     decks: [deckObject, ...]   or  decksUrl: "decks/index.json",
 *     title: "Skala",            // name on the home screen and in shared results
 *     storage: "rankup",         // keeps scores and settings apart per site
 *     theme: "light",            // first visit only; the player's choice wins after that
 *     daily: true, dailyLength: 8,
 *     page: false,               // true when the game is the whole page: its pages then
 *                                // scroll as the web page itself (a phone's address bar
 *                                // shrinks, a tap on the top of the screen goes back up)
 *     onGameOver: (result) => {} // { deck, daily, score, bestStreak, placements }
 *   })
 *
 * The path stays in true order at all times; a wrong tile is moved by the
 * engine and this file animates the move. Text from decks is only ever set with
 * textContent, never as HTML. */
(function (root) {
  "use strict";
  const E = root.RankUpEngine, P = root.SkalaPlaces;
  if (!E) throw new Error("Skala: load engine.js before ui.js");
  const art = root.TriviwArt.art;
  const I = root.TriviwI18n, tx = I.t, tn = I.tn, tnw = I.tnw, rich = I.rich;

  const SVG = "http://www.w3.org/2000/svg";
  const HEART = "M14 23S3 16 3 9a5.5 5.5 0 0 1 11-1 5.5 5.5 0 0 1 11 1c0 7-11 14-11 14z";
  const TICK = "M5 12l5 5 9-10";
  const CROSS = "M6 6l12 12M18 6L6 18";
  const ICONS = {
    year: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    founded: "M4 21V9l8-6 8 6v12M9 21v-6h6v6",
    price: "M3 12l9-9h8v8l-9 9zM15 8h.01",
    networth: "M12 3l8 4v2H4V7zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16",
    boxoffice: "M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4",
    speed: "M13 2L4 14h7l-1 8 9-12h-7z",
    horsepower: "M4 17a8 8 0 1 1 16 0M12 17l4-5M8 17h.01M16 17h.01",
    height: "M3 20l6-10 4 6 3-4 5 8z",
    elevation: "M3 20l7-12 4 6 2-3 5 9zM10 8V3l4 2-4 2",
    weight: "M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0",
    preptime: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    duration: "M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9",
    lifespan: "M3 12h4l2-5 4 10 2-5h6",
    population: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 4a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6",
    followers: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M19 8v6M16 11h6",
    stadiums: "M3 9c0-2 4-4 9-4s9 2 9 4v6c0 2-4 4-9 4s-9-2-9-4zM3 9c0 2 4 4 9 4s9-2 9-4",
    temperature: "M10 14V4a2 2 0 1 1 4 0v10a4 4 0 1 1-4 0z",
    depth: "M2 8c3 0 3-2 5-2s2 2 5 2 3-2 5-2 2 2 5 2M2 14c3 0 3-2 5-2s2 2 5 2 3-2 5-2 2 2 5 2M12 18v4",
    distance: "M5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.5 16.5C10 14 9 10 13 9s5-1 5-3",
    area: "M4 4h16v16H4zM4 12h16M12 4v16",
    calories: "M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 3 2 3-4z",
    albumsales: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    streams: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
    gamesales: "M6 9h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8zM8 11v4M6 13h4M16 12h.01M18 14h.01",
    inventions: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.500 1 2.500h6c0-1 .2-1.700 1-2.500A6 6 0 0 0 12 3z",
    landmarks: "M12 3L8 21M12 3l4 18M9.500 12h5M6 21h12",
    books: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8",
    birthdays: "M4 21h16v-8H4zM4 16c2.700 0 2.700 2 5.300 2s2.700-2 5.400-2 2.600 2 5.300 2M8 13v-3M12 13v-3M16 13v-3M8 6v.01M12 6v.01M16 6v.01",
    films: "M4 9h16v11H4zM4 9l1-5h15v5M9 4L8 9M14 4l-1 5",
    songs: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8",
    videogames: "M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9v6M4 15h16v6H4zM8 18h.01M15 18h3",
    animalweight: "M12 13c-3 0-5 2.500-5 5 0 1.500 1.500 2 2.500 1.500s1.500-.5 2.500-.5 1.500 0 2.500.5 2.500 0 2.500-1.500c0-2.500-2-5-5-5zM6 11a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM18 11a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM10 8a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM14 8a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4z",
    pregnancy: "M12 3c-3.500 0-6 5-6 10a6 6 0 0 0 12 0c0-5-2.500-10-6-10z",
    rivers: "M7 3c0 4 4 4 4 8s-5 4-5 10M15 3c0 4 4 4 4 8s-5 4-5 10",
    space: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM17.500 9.500C20 9 22 9 22 10c0 1.500-4 4-10 6s-10 2-10 1c0-.8 1.500-2 4-3",
    melting: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z",
    caffeine: "M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1a3 3 0 0 1 0 6h-1M8 3v3M12 3v3",
    sugar: "M4 8l8-5 8 5v8l-8 5-8-5zM4 8l8 5 8-5M12 13v8",
    water: "M8 4s4 4.500 4 7.500a4 4 0 0 1-8 0C4 8.500 8 4 8 4zM17 11s3 3.300 3 5.500a3 3 0 0 1-6 0c0-2.200 3-5.500 3-5.500z",
    other: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
  };
  // The path. A tile sits P apart from the next, between P_MIN and P_MAX; short
  // paths stretch to fill the board. ROOM is how far apart two neighbours' centres
  // must be for the tile in your hand to fit between them.
  const TILE_H = 68, GAP_H = 40, P_MIN = 108, P_MAX = 146, PAD_B = 62, PAD_T = 112, FLAG_Y = 78, ROOM = 148;
  // The smallest a number on a tile may shrink to.
  const MIN_VALUE_PX = 13;
  const MIN_LABEL_PX = 10, MIN_HAND_PX = 13;
  // World Tour: how long it runs, and how many tiles at each stop.
  const TOUR_STOPS = 8, TOUR_TILES = 5;
  const VERSION = "1.2.0";
  // Small drawings for the pages around the game.
  const PATH = {
    home: "M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z",
    lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
    book: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M9 8h7M9 12h5",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
    gear: "M19.70 12.00L22.15 12.96L21.75 15.00L19.11 14.95L17.44 17.44L18.50 19.86L16.77 21.01L14.95 19.11L12.00 19.70L11.04 22.15L9.00 21.75L9.05 19.11L6.56 17.44L4.14 18.50L2.99 16.77L4.89 14.95L4.30 12.00L1.85 11.04L2.25 9.00L4.89 9.05L6.56 6.56L5.50 4.14L7.23 2.99L9.05 4.89L12.00 4.30L12.96 1.85L15.00 2.25L14.95 4.89L17.44 6.56L19.86 5.50L21.01 7.23L19.11 9.05ZM12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",
    back: "M15 5l-7 7 7 7",
    history: "M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8M12 7.5V12l3 2",
    phone: "M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM10.5 18.5h3",
    next: "M9 5l7 7-7 7",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5",
    dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01",
    route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6",
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    share: "M12 3.5v11M8 7.5l4-4 4 4M5.5 11.5v7.5a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-7.5", // the share button iPhones show
    friends: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 14a6.5 6.5 0 0 1 3 6"
  };
  const MEDAL_ICON = "M8 3h8l-2.5 5h-3zM12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z";
  // Round 29: "climb" (every game climbs; nothing to choose) has no name to show; old games keep theirs in History.
  const LEVEL_NAMES = { get easy() { return tx("Easy"); }, get normal() { return tx("Medium"); }, get hard() { return tx("Hard"); }, climb: "" };
  const LEVEL_TEXT = { get easy() { return tx("Well known"); }, get normal() { return tx("Lesser known"); }, get hard() { return tx("Obscure"); }, climb: "" };
  // Tile colours climb with the path: this is the fallback for --ru-ramp.
  const RAMP = ["#BFB2FF", "#DDD6FF", "#F7F5FF", "#FFF6DE", "#FFEBB3"];
  const DECO = {
    tree: [["path", { class: "trunk", d: "M23 42V26" }], ["circle", { class: "leaf", cx: 23, cy: 18, r: 13 }], ["circle", { class: "leaf2", cx: 13, cy: 26, r: 8 }]],
    pine: [["path", { class: "trunk", d: "M23 42V34" }], ["path", { class: "leaf", d: "M10 36l13-22 13 22z" }], ["path", { class: "leaf2", d: "M13 24l10-17 10 17z" }]],
    flower: [["path", { class: "trunk", d: "M23 42V22" }], ["circle", { class: "flower", cx: 23, cy: 16, r: 8 }], ["circle", { class: "flower-mid", cx: 23, cy: 16, r: 3 }], ["path", { class: "leaf2", d: "M23 36c6-8 11-8 13-6c-4 6-8 8-13 6z" }]]
  };

  // ---- small helpers ---------------------------------------------------

  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (let i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) kid.forEach((k) => append(el, k));
    else el.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
  }
  // Empties an element and fills it again; anything left out (null, false) is simply skipped.
  function refill(el) { el.textContent = ""; for (let i = 1; i < arguments.length; i++) append(el, arguments[i]); return el; }
  function s(tag, attrs) {
    const el = document.createElementNS(SVG, tag);
    for (const k in attrs || {}) el.setAttribute(k, attrs[k]);
    for (let i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  }
  function icon(d, size, stroke, width) {
    return s("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: stroke || "#1B1530", "stroke-width": width || 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, s("path", { d: d }));
  }
  /* The mark (his pick, 11 Nov 2026, with the name Skala): three tiles stacked in order, each wider than the one above,
   * the widest yellow. [x, y, width, height, radius, ink] on a 96 square with corners of 22: "tp" takes the world's
   * colour (white on violet where the square is violet), "st" is always yellow. The icons, the loading screen and the
   * share pictures draw the same numbers (tools/make-assets.py, index.html). */
  const MARK = [[30, 16, 36, 17, 7, "tp"], [22, 39, 52, 17, 7, "tp"], [14, 62, 68, 17, 7, "st"]];
  function bars() {
    return s.apply(null, ["svg", { class: "ru-logo", viewBox: "0 0 96 96", "aria-hidden": "true" }, s("rect", { class: "bg", width: 96, height: 96, rx: 22 })]
      .concat(MARK.map(([x, y, w, hh, r, k]) => s("rect", { class: k, x: x, y: y, width: w, height: hh, rx: r }))));
  }
  // The name and the address on the share pictures: the game's own (set at mount), never written out twice.
  const brand = { name: "Skala", site: () => location.host };
  function drawMark(box, mx, my, u, bg, ink) {
    box(mx, my, 96 * u, 96 * u, 22 * u, bg);
    MARK.forEach(([x, y, w, hh, r, k]) => box(mx + x * u, my + y * u, w * u, hh * u, r * u, k === "st" ? "#FFD23F" : ink));
  }
  // A category's window: its own colours and pattern, its drawing. The same card everywhere it appears.
  function win(id, size) {
    const k = root.TriviwArt.has(id) ? id : "mix", sk = root.TriviwArt.skin(k);
    return h("span", { class: "ru-win", "data-p": sk.p, style: sk.css }, art(k, size));
  }
  /* Shrinks a line of text just enough to fit its box, never below `min` px, so
   * a long number is never cut off, whatever a deck holds. */
  function fitText(el, min) {
    el.style.fontSize = "";
    if (el.scrollWidth <= el.clientWidth) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    let px = Math.max(min, Math.floor((size * el.clientWidth / el.scrollWidth) * 10) / 10);
    el.style.fontSize = px + "px";
    while (px > min && el.scrollWidth > el.clientWidth) { px = Math.max(min, px - 0.5); el.style.fontSize = px + "px"; }
  }
  /* A name that needs more room than its box has: a little smaller, so the whole name shows and no long
   * word runs under the "?". Names that fit are left exactly as they were. */
  function fitName(el, min) {
    el.style.fontSize = "";
    el.style.overflowWrap = "normal"; // measured as whole words: a word that doesn't fit counts as too big, not as two pieces
    const over = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth;
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (size > min && over()) { size = Math.max(min, size - 0.5); el.style.fontSize = size + "px"; }
    el.style.overflowWrap = over() ? "" : "normal"; // only a name too long even at the smallest size may be split
  }
  // Labels side by side keep one size: each fitted, then all at the smallest (a row of mixed sizes looks broken).
  function fitAlike(els, min) {
    const list = [...els]; list.forEach((n) => fitName(n, min));
    const sizes = list.map((n) => parseFloat(getComputedStyle(n).fontSize)), least = Math.min.apply(null, sizes);
    list.forEach((n, i) => { if (sizes[i] > least) n.style.fontSize = least + "px"; });
  }
  function plural(n, one, many) { return tn(n, one, many); }
  /* Round 28's look: numbers in poster figures (Anton), the words around them in Inter. Splits a line already in the
   * player's language at its numbers ("3 of 5 points": 3 and 5 big), so its words and their order are the language's own. */
  function bigNums(text) {
    return String(text).split(/([+\u2212-]?\d[\d.,:\u00A0\u202F%]*)/).filter((p) => p !== "").map((p, i) => (/\d/.test(p) ? h("b", { class: "ru-n", text: p }) : p));
  }
  function hoursLeft(ms) {
    const hrs = Math.floor(ms / 3600000);
    if (hrs >= 1) return plural(hrs, "hour", "hours");
    return plural(Math.max(1, Math.round(ms / 60000)), "minute", "minutes");
  }
  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hex(c) { const v = c.trim().replace("#", ""); return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]; }
  /* One small spring step: position, speed, target. Returns the new [position, speed].
   * The damping is solved rather than added, and long frames are cut into short steps:
   * added plainly, a stiff spring runs away on a slow phone and flings a tile off the
   * screen (seen at frames over 29 ms). */
  function spring(p, v, t, k, c, dt) {
    const steps = Math.max(1, Math.ceil(dt / 0.012)), h_ = dt / steps;
    for (let i = 0; i < steps; i++) { v = (v + k * (t - p) * h_) / (1 + c * h_); p += v * h_; }
    return [p, v];
  }
  // The name of the site a card's number comes from.
  function sourceName(url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      const named = { "en.wikipedia.org": "Wikipedia", "wikipedia.org": "Wikipedia", "wikidata.org": "Wikidata", "web.archive.org": "Internet Archive" };
      if (named[host]) return named[host] === "Wikipedia" ? ({ fr: "Wikipédia", ru: "Википедия", ja: "ウィキペディア", ko: "위키백과", zh: "维基百科" }[I.lang] || "Wikipedia") : named[host];
      const p = host.split(".");
      return p.length > 2 && /^(co|com|org|ac|gov|net)$/.test(p[p.length - 2]) ? p.slice(-3).join(".") : p.slice(-2).join(".");
    } catch (e) { return ""; }
  }

  // Saved names keep their first prefix ("rankup:"), so nobody's progress is lost to the new name.
  function store(ns) {
    const key = (k) => "rankup:" + ns + ":" + k;
    const st = {
      changed: null, // called with the name of anything saved or deleted (saved progress follows it)
      get(k, d) { try { const v = localStorage.getItem(key(k)); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { const j = JSON.stringify(v); localStorage.setItem(key(k), j); if (root.TriviwNative && root.TriviwNative.on) root.TriviwNative.save(key(k), j); } catch (e) { /* private mode: play on without saving */ } if (st.changed) st.changed(k); },
      del(k) { try { localStorage.removeItem(key(k)); if (root.TriviwNative && root.TriviwNative.on) root.TriviwNative.drop(key(k)); } catch (e) { /* private mode */ } if (st.changed) st.changed(k); },
      // Every saved name starting with `prefix`, without this site's part.
      keys(prefix) {
        const head = key(prefix || ""), out = [];
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(head) === 0) out.push(k.slice(key("").length)); } } catch (e) { /* private mode */ }
        return out;
      }
    };
    return st;
  }

  // ---- the app -----------------------------------------------------------

  // The first screen: saved progress and counts (more.js), the home, then whatever the link asked for.
  function begin() {
    if (this.ready) this.ready();
    this.home();
    // A link to today's puzzle, a debate, a friend's score: once every tile is here (Round 19 loads them behind the home).
    this.whenCards(() => { this.openChallenge(); if (this.openLink) this.openLink(); });
  }

  function App(el, opts) {
    this.el = el;
    this.o = Object.assign({ title: "Skala", storage: "rankup", daily: true, dailyLength: 8, epoch: "2026-11-01", theme: "light", install: false, reportEmail: "" }, opts || {});
    this.st = store(this.o.storage);
    this.bigPicture = this.o.bigPicture !== false; // Round 27: the ladder and photo tiles (off only for a site that asks)
    { const pick = this.st.get("region", "auto"); regionPick = typeof pick === "string" && /^(auto|[a-z]{2})$/.test(pick) ? pick : "auto"; } // Settings, Region
    if (this.moveIn) this.moveIn(); // progress carried over from the old address, before anything reads it
    // The old address, once the new one is known: straight to the new one with this device's progress (more.js, moveOut).
    // The page's own loading mark stays on screen meanwhile.
    if (this.moveOut && this.moveOut()) return;
    brand.name = this.o.title;
    brand.site = () => (this.siteName ? this.siteName() : location.host);
    vibrateOn = this.st.get("vibrate", true) !== false;
    // Less motion: the player's own choice in Settings, else the site's, else the device's.
    const mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const chosen = this.st.get("motion", null);
    this.reduce = chosen ? chosen === "less" : this.o.reducedMotion !== undefined ? !!this.o.reducedMotion : !!(mq && mq.matches);
    el.classList.add("ru");
    el.dataset.theme = this.st.get("theme", this.o.theme === "dark" ? "dark" : "light");
    el.dataset.motion = this.reduce ? "reduce" : "full";
    el.dataset.cb = this.st.get("cb", false) === true ? "on" : "off"; // Round 26: colour-blind mode, off until chosen
    el.dataset.state = "loading";
    this.skin(this.way());
    if (this.o.page) el.dataset.scroll = "page";
    /* Round 22, found on Android 15's own WebView (Chrome 124): before Chrome 129 (and in some older Safaris) a size
     * container held everything "fixed to the screen" inside it, so on a long page the tab bar sat at the bottom of the
     * page, below the screen. Where a browser still does that, and on a phone-width screen (where the wide layouts never
     * apply and the container's width is the screen's), the game drops the container: cqw then measures the screen. */
    try {
      if (root.document && root.innerWidth < 640) {
        const box = document.createElement("div"), pin = document.createElement("div");
        box.style.cssText = "container-type:inline-size;position:absolute;left:0;top:60px;width:10px;height:10px;visibility:hidden";
        pin.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px";
        box.append(pin); document.body.append(box);
        const held = Math.abs(pin.getBoundingClientRect().top - box.getBoundingClientRect().top) < 1;
        box.remove();
        if (held) el.style.containerType = "normal";
      }
    } catch (e) { /* a browser that can't measure: leave it */ }
    const boot = el.querySelector(".ru-boot"); // the page's own loading mark stays until the first screen
    el.textContent = "";
    this.live = h("div", { class: "ru-sr", "aria-live": "polite" });
    this.screen = h("div", { style: "height:100%" });
    if (boot) this.screen.append(boot);
    el.append(this.screen, this.live);
    el.addEventListener("keydown", (e) => { this.pointer = false; if (e.key === "Escape" && this.closeOverlay) { e.preventDefault(); this.closeOverlay(); } });
    // Android's back button (Round 21): a sheet closes first, then a page goes back, and on the home the app steps aside.
    if (root.TriviwNative && root.TriviwNative.onBack) {
      root.TriviwNative.onBack(() => {
        if (this.closeOverlay && this.el.querySelector(".ru-overlay, .ru-sheet, .ru-panel, .ru-stopcard")) { this.closeOverlay(); return true; }
        const back = this.el.querySelector(".ru-subtop [data-act=back], [data-act=exit]");
        if (back && this.el.dataset.state !== "home") { back.click(); return true; }
        if (this.el.dataset.state !== "home") { this.home(); return true; }
        return false;
      });
      if (root.TriviwNative.onLink) root.TriviwNative.onLink();
    }
    el.addEventListener("pointerdown", () => { this.pointer = true; }, true);
    // A drag listens to the whole window, not only the tray: a release can land
    // anywhere, or never arrive at all (the browser lost the pointer, the window lost
    // focus). A tile must never stay held with no finger or button on it.
    if (root.addEventListener) {
      root.addEventListener("pointermove", (e) => { if (this.drag) this.drag.move(e); }, true);
      root.addEventListener("pointerup", (e) => { if (this.drag) this.drag.end(e, false); }, true);
      root.addEventListener("pointercancel", (e) => { if (this.drag) this.drag.end(e, true); }, true);
      root.addEventListener("blur", () => { if (this.drag) this.drag.end(null, true); });
      document.addEventListener("visibilitychange", () => { if (document.hidden && this.drag) this.drag.end(null, true); });
    }
    if (root.ResizeObserver) {
      let lastW = 0, lastH = 0;
      new ResizeObserver(() => {
        const w = el.clientWidth, hh = el.clientHeight;
        if (w === lastW && hh === lastH) return;
        lastW = w; lastH = hh;
        if (el.dataset.state === "home" && (w >= WIDE) !== !!this.homeWide) { this.home(); return; }
        if (!this.track) return;
        if (this.phase !== "idle") this.relayout = true; // after the move finishes
        else this.layoutBoard(false);
      }).observe(el);
    }
    // Who has already played is settled once, at the first opening (13 Nov 2026: settled at the first Classic game instead,
    // a newcomer whose first game was Rush or a friend's game never saw Classic's first-tile hint).
    this.coachInit();
    this.wireBack();
    this.load();
  }

  /* The back button (Android's, a browser's, a swipe): it steps back through the game instead of
   * leaving it. A pop-up closes; a game or an inner page goes home; only at home does it leave. */
  App.prototype.begin = begin;
  // Runs fn once every category's tiles are here; until then a thin bar runs along the top (a moment, on a slow phone).
  // Whether a game in this category must wait for tiles: every category's until they're here, a retired one's until its own
  // file is (no category given: every category's).
  App.prototype.needCards = function (deck) {
    if (deck && deck.cards && deck.cards.length) return false;
    return this.cardsAll === false || !!(deck && deck.gone && this.loadGone);
  };
  App.prototype.whenCards = function (fn, deck) {
    if (deck && deck.gone && this.loadGone && !(deck.cards && deck.cards.length)) {
      this.el.dataset.waiting = "";
      this.cardsNext = fn;
      const p = this.loadGone(deck);
      if (this.cardsWait === p) return;
      this.cardsWait = p;
      p.then(() => { delete this.el.dataset.waiting; this.cardsWait = null; const f = this.cardsNext; this.cardsNext = null; if (f) f(); },
        () => { delete this.el.dataset.waiting; this.cardsWait = null; this.cardsNext = null; this.say(tx("Couldn't connect, try again")); });
      return;
    }
    if (this.cardsAll !== false) return fn();
    if (this.cardsFailed && this.fetchCards) this.fetchCards();
    this.el.dataset.waiting = "";
    // Taps while waiting: only the last thing asked for opens, once.
    this.cardsNext = fn;
    const p = this.cardsReady;
    if (this.cardsWait === p) return;
    this.cardsWait = p;
    p.then(() => { delete this.el.dataset.waiting; const f = this.cardsNext; this.cardsNext = null; if (f) f(); },
      () => { delete this.el.dataset.waiting; this.cardsWait = null; this.cardsNext = null; this.say(tx("Couldn't connect, try again")); });
  };
  App.prototype.wireBack = function () {
    if (!root.history || !history.pushState || !root.addEventListener) return;
    try { history.replaceState({ ru: "root" }, ""); } catch (e) { return; }
    this.armBack = () => { try { if (!history.state || history.state.ru !== "app") history.pushState({ ru: "app" }, ""); } catch (e) { /* no history here */ } };
    // Back home by the game's own buttons: that extra step comes off, so one Back press leaves.
    this.disarmBack = () => { try { if (history.state && history.state.ru === "app") { this.skipPop = true; history.back(); } } catch (e) { /* no history here */ } };
    root.addEventListener("popstate", () => {
      if (this.skipPop) { this.skipPop = false; if (this.el.dataset.state !== "home") this.armBack(); return; }
      if (this.drag) this.drag.end(null, true);
      const moment = this.el.querySelector(".ru-moment");
      if (moment) { moment.click(); this.armBack(); return; }
      if (this.closeOverlay) { this.closeOverlay(); this.armBack(); return; }
      const st = this.el.dataset.state;
      if (st === "home") return;
      if (st === "medals") { this.you(); this.armBack(); return; } // every medal: back to You, where it opened
      if (st === "histgame") { this.notebook("games"); this.armBack(); return; } // a game from History: back to History
      // Round 23: a Review goes back where it came from (History, or home after a game); all your bests back to History.
      if (st === "review") { if (this.reviewFrom === "end") this.home(); else this.notebook("games"); this.armBack(); return; }
      if (st === "bests") { this.notebook("games"); this.armBack(); return; }
      if (["learned", "notes", "friends", "you"].indexOf(st) < 0 && this.goBack && this.el.dataset.paged === undefined) { this.goBack(); return; }
      this.home();
    });
  };

  App.prototype.say = function (text) {
    this.live.textContent = "";
    setTimeout(() => { this.live.textContent = text; }, 30);
  };

  App.prototype.load = async function () {
    try {
      // Round 19 (13 Nov 2026: "Optimise the whole app to load faster"): the first screen comes from the categories' list (no
      // tiles) and today's category alone, in the player's language; every tile, and its words, comes in behind. A game,
      // a link or the tiles' search wait for that, a moment at most.
      if (!this.o.decks && this.o.metaUrl && this.o.decksUrl && root.fetch) {
        const base = document.baseURI;
        const get = async (url) => {
          for (let i = 0; ; i++) {
            try { const r = await fetch(url); if (!r.ok) throw new Error(r.status + " " + url); return await r.json(); }
            catch (err) { if (i >= 2) throw err; await wait(300 * (i + 1) * (i + 1)); }
          }
        };
        E.indianMoney = inIndia(); // crore in India, millions and billions of rupees elsewhere
        E.units = unitsHere(); // feet and miles in the US, miles in the UK (Round 26)
        const meta = (await Promise.all([I.init(this.st, base), get(new URL(this.o.metaUrl, base))]))[1];
        // Round 26: every category is loaded (a friend's link or your History can open any); the lists show the ones made
        // for where you are (this.decks).
        this.allDecks = (meta.decks || []).map((d) => Object.assign({ cards: [] }, d));
        this.decks = this.allDecks.filter((d) => this.shows(d));
        if (!this.decks.length) throw new Error("no playable decks");
        const today = this.dailyDeck(E.utcDay()), ver = new URL(this.o.decksUrl, base).search;
        const first = await Promise.all([get(new URL("dist/decks/" + today.id + ".json" + ver, base)).catch(() => null), I.loadDeckCards(today.id).catch(() => null)]);
        const firstOk = !!(first[0] && !E.checkDeck(first[0]).length);
        if (firstOk) today.cards = first[0].cards;
        I.applyDecks(this.allDecks);
        this.cardsAll = false;
        const fetchAll = () => Promise.all([get(new URL(this.o.decksUrl, base)), I.loadCards().catch(() => null)]).then(([all]) => {
          const byId = new Map((all.decks || []).map((d) => [d.id, d]));
          this.allDecks = this.allDecks.filter((d) => {
            // A retired category isn't in the big file: it stays in the list (past days keep their category) and its tiles come
            // when a game asks for them (whenCards).
            if (d.gone && !byId.has(d.id)) return true;
            const f = byId.get(d.id), p = f ? E.checkDeck(f) : ["missing"];
            if (p.length) { console.warn("Skala: skipping deck " + d.id + ": " + p.join("; ")); return false; }
            if (!(d === today && d.cards.length)) d.cards = f.cards;
            return true;
          });
          this.decks = this.allDecks.filter((d) => this.shows(d));
          I.applyDecks(this.allDecks);
          this.cardMap = null;
          this.cardsAll = true;
          // Today's tiles didn't come first (a dropped request): the home draws them now that every tile is here.
          if (!firstOk && this.el.dataset.state === "home") this.home();
        });
        // A retired category's tiles, from its own file: once, when a past day, a History game or a friend's link opens it.
        this.loadGone = (d) => d.loading || (d.loading = Promise.all([get(new URL("dist/decks/" + d.id + ".json" + ver, base)), I.loadDeckCards(d.id).catch(() => null)]).then(([f]) => {
          const p = E.checkDeck(f);
          if (p.length) throw new Error(d.id + ": " + p.join("; "));
          d.cards = f.cards;
          I.applyDecks([d]);
          this.cardMap = null;
        }, (err) => { d.loading = null; throw err; }));
        // A dropped connection: the next game asked for tries again (whenCards), rather than failing for good.
        this.fetchCards = () => {
          this.cardsFailed = false;
          this.cardsReady = fetchAll();
          this.cardsReady.catch((err) => { this.cardsFailed = true; console.error("Skala: the tiles didn't load", err); });
          return this.cardsReady;
        };
        this.fetchCards();
        this.begin();
        return;
      }
      await I.init(this.st, document.baseURI);
      let decks = this.o.decks;
      if (!decks && this.o.decksUrl) {
        // One retry per file; a deck that still fails is left out rather than
        // stopping every other deck from being played.
        // An index may hold the decks themselves (one request: the build's
        // dist/decks.json) or point at one file per deck. Files are fetched a
        // few at a time, each tried three times.
        const get = async (url) => {
          for (let i = 0; ; i++) {
            try { const r = await fetch(url); if (!r.ok) throw new Error(r.status + " " + url); return await r.json(); }
            catch (err) { if (i >= 2) throw err; await wait(300 * (i + 1) * (i + 1)); }
          }
        };
        const base = new URL(this.o.decksUrl, document.baseURI);
        const list = (await get(base)).decks || [];
        const got = new Array(list.length);
        let next = 0;
        const worker = async () => {
          while (next < list.length) {
            const i = next++, d = list[i];
            if (d.cards) { got[i] = d; continue; }
            try { got[i] = await get(new URL(d.file, base)); }
            catch (err) { console.warn("Skala: couldn't load " + d.file, err); }
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        decks = got.filter(Boolean);
      }
      this.allDecks = (decks || []).filter((d) => {
        const p = E.checkDeck(d);
        if (p.length) console.warn("Skala: skipping deck " + (d && d.id) + ": " + p.join("; "));
        return !p.length;
      });
      // India-only categories (13 Nov 2026: "Remove from the app any India specific references ... foreigners wouldn't care
      // about SRK") became Round 26's rule for every place: a category made for some places (only) shows there.
      this.decks = this.allDecks.filter((d) => this.shows(d));
      E.indianMoney = inIndia(); // crore in India, millions and billions of rupees elsewhere
      E.units = unitsHere(); // feet and miles in the US, miles in the UK (Round 26)
      if (!this.decks.length) throw new Error("no playable decks");
      I.applyDecks(this.allDecks);
      this.begin();
    } catch (err) {
      console.error("Skala:", err);
      this.el.dataset.state = "error";
      this.screen.replaceChildren(h("div", { class: "ru-error" },
        h("p", { text: tx("The cards didn't load") }),
        h("button", { class: "ru-btn", type: "button", text: tx("Try again"), onclick: () => this.load() })));
    }
  };

  // ---- sound and touch: browser-made, sound off until the player turns it on -------

  /* Sound is Off, Low, Medium or High (his note, 9 Nov 2026: "turn down or off volume"). Medium is how loud the
   * game always was; everything goes through one volume, so a new level needs nothing changed elsewhere. A player
   * who turned the old switch off keeps silence. */
  const VOLUMES = [0, 0.4, 1, 1.6];
  App.prototype.volume = function () {
    let v = this.st.get("volume", null);
    if (v === null) v = this.st.get("sound", true) ? 2 : 0;
    return VOLUMES[v] === undefined ? 2 : v;
  };
  App.prototype.setVolume = function (v) { this.st.set("volume", v); if (this.speakerNode) this.speakerNode.gain.value = VOLUMES[v]; };
  App.prototype.soundOn = function () { return this.volume() > 0; };
  App.prototype.speaker = function (a) {
    if (!this.speakerNode) { this.speakerNode = a.createGain(); this.speakerNode.connect(a.destination); }
    this.speakerNode.gain.value = VOLUMES[this.volume()];
    return this.speakerNode;
  };
  App.prototype.ac = function () {
    this.audio = this.audio || new (root.AudioContext || root.webkitAudioContext)();
    if (this.audio.state === "suspended") this.audio.resume();
    return this.audio;
  };
  // Sounds still to come when a screen closes: called off, and anything already playing stopped.
  App.prototype.later = function (fn, ms) { const t = setTimeout(fn, ms); (this.laters = this.laters || []).push(t); return t; };
  App.prototype.hush = function () {
    (this.laters || []).forEach(clearTimeout); this.laters = [];
    (this.playing || []).forEach((n) => { try { n.stop(); } catch (e) { /* already done */ } }); this.playing = [];
  };
  App.prototype.keep = function (node, dur) { const list = this.playing = (this.playing || []).filter((x) => x.ends > Date.now()); node.ends = Date.now() + dur; list.push(node); };
  App.prototype.tone = function (freq, ms, gain, type, slide, at) {
    if (!this.soundOn()) return;
    try {
      const a = this.ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (at || 0);
      o.type = type || "triangle";
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + ms / 1000);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g); g.connect(this.speaker(a));
      o.start(t); o.stop(t + ms / 1000 + 0.02);
      this.keep(o, (at || 0) * 1000 + ms + 40);
    } catch (e) { /* no sound here */ }
  };
  // A burst of filtered noise: a whoosh of fire, a crackle of ice, a tile set down on wood.
  App.prototype.noise = function (ms, gain, type, f0, f1, at) {
    if (!this.soundOn()) return;
    try {
      const a = this.ac();
      if (!this.noiseBuf) { const n = a.sampleRate, b = a.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = b; }
      const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + (at || 0), dur = ms / 1000;
      s.buffer = this.noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f0, t);
      if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.03, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl); fl.connect(g); g.connect(this.speaker(a));
      s.start(t); s.stop(t + dur + 0.02);
      this.keep(s, (at || 0) * 1000 + ms + 40);
    } catch (e) { /* no sound here */ }
  };
  // The game's few sounds, each made here: nothing to download.
  App.prototype.sfx = function (name, step) {
    const note = (f, at, ms, g, type) => this.tone(f, ms || 180, g || 0.07, type || "triangle", null, at);
    if (name === "place") { this.noise(70, 0.16, "lowpass", 900, 240); this.tone(150, 80, 0.12, "sine", 90); }
    else if (name === "right") { const k = Math.pow(2, (step || 0) / 12); note(660 * k, 0, 150, 0.075); note(990 * k, 0.08, 220, 0.075); note(1320 * k, 0.16, 200, 0.03, "sine"); } // a semitone up per right in a row (Rush)
    else if (name === "wrong") { this.tone(260, 260, 0.1, "triangle", 130); this.tone(196, 300, 0.05, "sawtooth", 98, 0.02); }
    else if (name === "run") { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.075, 200, 0.07)); }
    else if (name === "best") { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.09, 260, 0.08)); note(1568, 0.5, 420, 0.06, "sine"); }
    else if (name === "over") { [392, 330, 262].forEach((f, i) => note(f, i * 0.14, 300, 0.07)); }
    else if (name === "tick") { this.tone(1250, 30, 0.03, "square"); }
    else if (name === "hurry") { this.tone(880, 60, 0.05, "square"); }
    else if (name === "whoosh") { this.noise(620, 0.22, "bandpass", 300, 2400); this.tone(90, 420, 0.1, "sine", 200); }
    else if (name === "roar") { this.noise(1400, 0.3, "bandpass", 180, 2800); this.noise(1000, 0.16, "highpass", 2000, 6000, 0.3); this.tone(70, 900, 0.14, "sine", 180); }
    else if (name === "freeze") { for (let i = 0; i < 16; i++) this.noise(30, 0.05 + Math.random() * 0.05, "highpass", 3000 + Math.random() * 4000, null, 0.9 + i * 0.15 + Math.random() * 0.08); this.tone(1800, 500, 0.03, "sine", 2800, 3.4); this.tone(2640, 700, 0.03, "sine", null, 3.45); }
    else if (name === "shatter") { for (let i = 0; i < 12; i++) this.noise(90, 0.1, "highpass", 2500 + Math.random() * 5000, null, i * 0.025); this.noise(900, 0.2, "bandpass", 300, 2200, 0.05); }
    else if (name === "fizzle") { this.noise(1600, 0.16, "highpass", 3600, 900); this.tone(180, 1200, 0.07, "sine", 70); }
  };
  let vibrateOn = true;
  function canVibrate() { return !!((root.TriviwNative && root.TriviwNative.on) || (navigator.vibrate && root.matchMedia && root.matchMedia("(pointer: coarse)").matches)); }
  // A vibration: the pattern for the web, and for the app what it means ("success", "error"), so Android and iOS play their
  // own (Round 26: Rush's +3 s bonus, a three-part pattern, played as an error in the app).
  function buzz(p, kind) { if (!vibrateOn) return; if (root.TriviwNative && root.TriviwNative.buzz(p, kind)) return; if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* not allowed yet */ } } }
  App.prototype.tick = function () { buzz(7); this.sfx("tick"); };

  // ---- home ----------------------------------------------------------------

  // Today's category is the same for everyone, so it's chosen from every category loaded, never only the ones shown here.
  App.prototype.dailyDeck = function (day) { return E.dailyDeck(this.allDecks || this.decks, day); };
  App.prototype.deckById = function (id) { return (this.allDecks || this.decks).find((d) => d.id === id) || null; };
  /* The categories a random pick draws from (Round 26). Alone: the ones shown here, less those this region barely knows
   * (under a tenth of their tiles well known: NBA, F1 and game sales in India). Rush's all-categories games and any game
   * two people share draw from a list both phones make alike, from the region the link names: the categories for
   * everyone (and that region's own), less those it barely knows; with no region (rooms), those every region knows. */
  const KNOWS = 10;
  App.prototype.soloMix = function () {
    const r = this.region(), list = this.decks.filter((d) => !(r && d.fam && d.fam[r] !== undefined && d.fam[r] < KNOWS));
    return list.length ? list : this.decks;
  };
  App.prototype.sharedMix = function (rg) {
    const r = rg === "in" || rg === "eu" || rg === "us" ? rg : null, at = r === "in" ? ["in", "cricket"] : r ? [r] : [];
    const list = (this.allDecks || this.decks).filter((d) => !d.gone && (!d.only || d.only.some((p) => at.indexOf(p) >= 0)) &&
      !(d.fam && (r ? d.fam[r] !== undefined && d.fam[r] < KNOWS : Math.min(d.fam.in, d.fam.eu, d.fam.us) < KNOWS)));
    return list.length ? list : this.decks;
  };
  // A player in India: the phone's time zone, or a language set for India (en-IN, hi-IN).
  App.prototype.inIndia = function () { return inIndia(); }; // Call it's India-only events (Round 24)
  /* Round 25 (26 Nov 2026), a tester in Europe: "add the localisation not only in terms of language, but also in terms of
   * content". Round 26 made it a country: the phone's time zone (src/places.js), or the one picked under Settings, Region
   * (like YouTube's Location: an Indian in Berlin can have India's categories). The country gives the region whose
   * ratings the tiles use (India, Europe, the US and Canada; anywhere else, the worldwide ratings) and the places a
   * category is made for. The cookie card goes by the time zone alone (more.js consentArea): where the phone is. */
  let regionPick = "auto";
  function autoCountry() {
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* no time zone: the languages decide */ }
    const cc = P.countryOf(tz);
    if (cc === "in" || ((root.navigator && navigator.languages) || []).some((l) => /-IN$/i.test(l))) return "in";
    return cc;
  }
  function country() { return regionPick !== "auto" ? regionPick : autoCountry(); }
  App.prototype.country = function () { return country(); };
  App.prototype.autoCountry = function () { return autoCountry(); };
  App.prototype.places = function () { return P.placesOf(country()); };
  App.prototype.shows = function (d) { return P.showsFor(d, this.places()); };
  App.prototype.region = function () { const r = P.regionOf(country()); return r === "w" ? null : r; };
  // Games two people share (today's puzzle, rooms) deal the tiles known everywhere, so both get the same; today's puzzles
  // before the regions came keep the tiles they had.
  const REGION_FROM = "2026-11-30";
  App.prototype.sharedRegion = function (day) { return !day || day >= REGION_FROM ? "all" : null; };
  // Round 26: no two tiles in one game closer than a coin flip; today's puzzles from this day on (the days before keep
  // their tiles, and a puzzle left midway picks up where it was).
  const GAP_FROM = "2026-12-03";
  App.prototype.sharedGap = function (day) { return !day || day >= GAP_FROM; };
  /* Today's game (Round 29, his pick D4, 27 Nov 2026): from CLIMB_FROM, one game for everyone: Rank (Card Table), ten
   * tiles, opening on two placed tiles and climbing by tiles placed, so every player is dealt the same ten. Earlier days
   * are dealt exactly as they were (eight tiles, Medium). */
  const CLIMB_FROM = "2026-11-28";
  App.prototype.dailySpec = function (day) {
    return day >= CLIMB_FROM ? { level: "climb", length: 10, starts: 2, climbBy: "placed" } : { level: "normal", length: this.o.dailyLength, starts: 1 };
  };
  function inIndia() { return country() === "in"; }
  function unitsHere() { const c = country(); return c === "us" ? "us" : c === "gb" ? "uk" : null; }

  App.prototype.daysInRow = function () {
    if (this.streak) return this.streak().n;
    const d = this.st.get("dailyDays", { n: 0, last: null });
    if (!d.last) return 0;
    const gap = Math.round((Date.parse(E.utcDay() + "T00:00:00Z") - Date.parse(d.last + "T00:00:00Z")) / 86400000);
    return gap <= 1 ? d.n : 0;
  };

  // Removes any panel, details card or rules left on top of the screen.
  App.prototype.clearLayers = function () {
    this.closeOverlay = null;
    this.el.querySelectorAll(":scope > .ru-overlay, :scope > .ru-hints").forEach((n) => n.remove());
  };

  // Leaves the board: stops its loop and anything left on top of it.
  App.prototype.leave = function () {
    this.clearLayers();
    this.stopLoop();
    this.track = null;
    this.g = null;
    delete this.el.dataset.focus;
  };

  /* A page that scrolls, with the tab bar along the bottom (Play, Learned, You)
   * or, for a page reached from one of those, a back button instead. A page
   * drawn again in place keeps its scroll. */
  App.prototype.page = function (state, tab, content) {
    const doc = this.el.dataset.scroll === "page";
    const old = this.screen.querySelector(".ru-page");
    const keep = old && old.dataset.page === state ? (doc ? root.scrollY : old.scrollTop)
      : state === "home" && this.homeY && this.pageNow && !this.pageNow.tab && this.pageNow.state !== "home" ? this.homeY : 0; // back from a game: where you were
    this.leave();
    this.playLvl = null;
    this.el.dataset.state = state;
    this.skin(this.way());
    this.el.dataset.paged = "";
    if (tab) this.lastTab = tab;
    if (state !== "home" && this.armBack) this.armBack();
    else if (state === "home" && this.disarmBack) this.disarmBack();
    const bar = tab || ((this.el.clientWidth || 0) >= 900 ? this.lastTab || "play" : null);
    const page = h("div", { class: "ru-page ru-" + state + (bar ? " tabbed" : ""), "data-page": state }, h("div", { class: "ru-page-in" }, content));
    // How it arrives: a tab fades in; a page opened from another slides in from the right, and
    // going back slides in from the left; the same page drawn again (a setting changed) just is.
    const was = this.pageNow || null;
    page.dataset.enter = !was || was.state === state ? "none" : tab ? (was.tab ? "tab" : "pop") : "push";
    this.pageNow = { state: state, tab: tab || null };
    this.screen.replaceChildren.apply(this.screen, [page].concat(bar ? [this.tabBar(bar)] : []));
    if (doc) root.scrollTo(0, keep); else page.scrollTop = keep;
    return page;
  };

  App.prototype.tabBar = function (now) {
    const waiting = this.notesWaiting().length;
    // Keys stay on the tab that was pressed, though the page under it is new.
    const tab = (id, label, d, go, badge) => h("button", { class: "ru-tab", type: "button", "data-tab": id, "aria-current": id === now ? "page" : null,
        onclick: () => { go(); const b = this.el.querySelector('.ru-tab[data-tab="' + id + '"]'); if (b && !this.pointer) b.focus({ preventScroll: true }); },
        "aria-label": badge ? tx("{tab}, {tiles} to practise", { tab: label, tiles: plural(badge, "tile", "tiles") }) : null },
      icon(d, 22, "currentColor", 2.2), h("span", { text: label }),
      badge ? h("span", { class: "ru-note-count", "aria-hidden": "true", text: badge > 99 ? "99+" : String(badge) }) : null);
    return h("nav", { class: "ru-tabs", "aria-label": tx("Sections") },
      h("div", { class: "ru-railbrand", "aria-hidden": "true" }, h("span", { class: "mk" }, bars()), this.o.title),
      tab("play", tx("Play@@tab"), PATH.home, () => this.home()),
      tab("learned", tx("History@@tab"), PATH.history, () => this.notebook(), waiting),
      this.friends ? tab("friends", tx("Friends"), PATH.friends, () => this.friends()) : null,
      tab("you", tx("You@@tab"), PATH.user, () => this.you()));
  };

  // A round button for the top corner of a page.
  function roundButton(act, label, d, fn) {
    return h("button", { class: "ru-round", type: "button", "data-act": act, "aria-label": label, title: label, onclick: fn }, icon(d, 20, "currentColor", 2.3));
  }
  function pageHead(title, back) {
    return h("header", { class: "ru-top ru-subtop" }, back ? roundButton("back", tx("Back"), PATH.back, back) : null, h("h1", { class: "ru-page-title", text: title }));
  }
  function label(text) { return h("h2", { class: "ru-label", text: text }); }


  /* Home (his picks, 11 Nov 2026). "Every card is a game": one kind of button, so a newcomer has nothing to compare. The
   * date, what the game is, today's puzzle with a peek at its first tiles, four topics everyone knows as posters, then
   * more topics and playing with a friend. A white page with the posters' colours (his pick: Clean white's layout with
   * the Posters' colours). A topic opens its categories; a category opens a sheet for how to play and how hard. */
  // Each colour is the brightest that keeps white text readable (4.5:1, test/play.py measures it).
  const TOPICS = {
    "Film and TV": { icon: "boxoffice", c: "#E42132", lip: "#A8141F", get name() { return tx("Film and TV"); }, get line() { return tx("Stars, Oscars"); } },
    Sport: { icon: "transfers", c: "#128557", lip: "#0B5E3D", get name() { return tx("Sports"); }, get line() { return tx("Transfers, goals, runs"); } },
    "Food and drink": { icon: "calories", c: "#BB5900", lip: "#853F00", get name() { return tx("Food"); }, get line() { return tx("Prices, chains, sugar"); } },
    Music: { icon: "streams", c: "#196DF4", lip: "#0F4FB8", get name() { return tx("Music"); }, get line() { return tx("Spotify, bands, K-pop"); } },
    Games: { icon: "gamesales", c: "#7C3AED", lip: "#5B21B6" },
    Celebrities: { icon: "bollywoodstars", c: "#DD2273", lip: "#A3165A" },
    World: { icon: "area", c: "#0D8090", lip: "#095C68", get name() { return tx("World"); }, get line() { return tx("Tallest, biggest, most people"); } },
    History: { icon: "landmarks", c: "#A0662B", lip: "#7A4C1E" },
    "Nature and science": { icon: "animalweight", c: "#4F56D6", lip: "#383FB0", get name() { return tx("Science"); }, get line() { return tx("Speed, space, animals"); } },
    "Everyday things": { icon: "price", c: "#475569", lip: "#334155" },
    "pack:cricket": { icon: "cricketruns", c: "#15803D", lip: "#0F5F2D" },
    "pack:football": { icon: "worldcupgoals", c: "#1D4ED8", lip: "#1739A6" },
    "pack:bollywood": { icon: "bollywoodyears", c: "#DB2576", lip: "#A51C59" },
    "pack:kpop": { icon: "kpopdebut", c: "#9333EA", lip: "#6E22B3" }
  };
  /* Round 25, his pick A (26 Nov 2026): the four posters are picked for where you are. India: Movies, Sports, Music, Food;
   * Europe, the US and everywhere else: World, Sports, Movies, Science (the tester: "some nice categories are a bit hidden
   * and some less interesting ones are very prominent"). Round 11's four were Movies, Sports, Food, Music for everyone. */
  const HOME_BY_REGION = { in: ["Film and TV", "Sport", "Music", "Food and drink"], other: ["World", "Sport", "Film and TV", "Nature and science"] };
  const homeDefault = (app) => HOME_BY_REGION[app.region() === "in" ? "in" : "other"];
  const WIDE = 1120;
  App.prototype.home = function () {
    this.homeWide = (this.el.clientWidth || 400) >= WIDE;
    const topics = this.topicList(), four = this.homeTopics().map((k) => topics.find((t) => t.key === k)).filter(Boolean);
    const row = (act, d, text, go) => h("button", { class: "ru-hrow", type: "button", "data-act": act, onclick: go },
      icon(d, 22, "currentColor", 2.3), h("span", { text: text }), icon(PATH.next, 16, "currentColor", 2.6));
    this.page("home", "play", [
      h("div", { class: "ru-homecol" },
        h("header", { class: "ru-top ru-hometop" },
          h("h1", { class: "ru-brand" }, h("span", { class: "ru-brand-mark" }, bars()), h("span", { class: "ru-brand-tx" }, h("span", { class: "nm", text: this.o.title }))),
          h("div", { class: "ru-top-end" }, h("button", { class: "ru-lang", type: "button", "data-act": "language", "aria-label": tx("Language"), title: tx("Language"), onclick: () => this.langSheet() }, flag(I.flagOf(I.lang), 28)),
            this.streakPill ? this.streakPill() : null)),
        this.folio ? this.folio() : null,
        // His pick A, 11 Nov 2026: "Put things in order" as the page's heading read as if it belonged to nothing. It is the
        // name's line now (above), "Today's puzzle" heads its card, and the posters have their own heading.
        // Round 28 (design review C1): today's puzzle first with the streak line inside it, then Jump back in, then the
        // topics with See all in their heading, then past puzzles (moved from You). Play with a friend lives in Friends and
        // on every category's sheet; the theme switch lives in Settings.
        // On a computer, two columns (main: today and topics; side: jump back in, past puzzles); on a phone the two
        // wrappers flatten and each part keeps its place in one column (CSS order).
        h("div", { class: "ru-homemain" },
          this.o.daily ? h("h2", { class: "ru-home-title", style: "order:1", text: tx("Today's puzzle") }) : null,
          this.o.daily ? h("div", { class: "ru-hometoday", style: "order:2" }, this.todayCard(this.streakStrip ? this.streakStrip() : null)) : (this.streakStrip ? this.streakStrip() : null),
          h("div", { class: "ru-home-sechead", style: "order:5" }, h("h2", { class: "ru-home-sec", text: tx("Topics") }), h("button", { class: "ru-seeall-link", type: "button", "data-act": "topics", onclick: () => this.topics() }, tx("See all"))),
          h("div", { class: "ru-posters", role: "list", "aria-label": tx("Topics"), style: "order:6" }, four.map((t) => this.poster(t, true)))),
        h("div", { class: "ru-homeside" },
          this.carryCard() ? h("h2", { class: "ru-home-sec", style: "order:3", text: tx("Jump back in") }) : null,
          this.carryCard() ? h("div", { style: "order:4" }, this.carryCard()) : null,
          h("div", { class: "ru-hlist", style: "order:7" },
            row("archive", PATH.history, tx("Past puzzles"), () => this.archive("home"))),
          // Round 28: on a computer the side column shows the last three days under it (a daily puzzle's archive, as the
          // big puzzle apps do), rather than one link over an empty column.
          this.homeWide && this.o.daily ? h("div", { class: "ru-card ru-rows ru-hpast", style: "order:8" }, this.pastDays(3).map((day) => this.archiveRow(day))) : null))
    ]);
    this.fitPosters();
    if (this.afterHome) this.afterHome();
    if (this.askDownloadNow()) setTimeout(() => { if (this.el.dataset.state === "home" && !this.el.querySelector(".ru-overlay") && !this.el.querySelector(".ru-consent")) this.downloadAsk(); }, 900);
  };
  // (Light and dark: a switch in Settings since Round 21; the moon button beside the flag went with it.)
  // The home's four posters: the topics you play most, once you've played a few games; Movies, Sports, Food, Music before.
  App.prototype.homeTopics = function () {
    const groups = this.groups(), count = {};
    (this.st.get("history", []) || []).forEach((x) => { const g = x && x.d && groups.find((gr) => gr.decks.some((d) => d.id === x.d)); if (g) count[g.name] = (count[g.name] || 0) + 1; });
    const played = Object.keys(count).reduce((a, k) => a + count[k], 0);
    const HOME = homeDefault(this);
    if (played < 3) return HOME;
    const at = (k) => { const i = HOME.indexOf(k); return i < 0 ? 99 : i; }; // a tie keeps the usual order
    const liked = Object.keys(count).sort((a, b) => count[b] - count[a] || at(a) - at(b)).slice(0, 4);
    return liked.concat(HOME.filter((k) => liked.indexOf(k) < 0)).slice(0, 4);
  };
  // A long word ("Erscheinungsjahre") gets a little smaller rather than broken in two, in every language; again once the fonts are in.
  App.prototype.fitPosters = function () {
    const run = () => {
      this.el.querySelectorAll(".ru-poster").forEach((p) => { const n = p.querySelector(".nm"), l = p.querySelector(".ln"); if (n) fitName(n, 15); if (l) fitName(l, 10); });
      this.el.querySelectorAll(".ru-today h2").forEach((n) => fitName(n, 15)); // "Головоломка дня" on a 320 phone
      this.el.querySelectorAll(".ru-today h3").forEach((n) => fitText(n, 26)); // Round 28: the day's name in poster type ("EINWOHNERZAHL") shrinks, never breaks
    };
    run(); // at once (a busy phone's next frame can be late), then again as the page settles and once the fonts are in
    requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };

  // Every topic: the subjects, then the four fan packs. The four on the home keep their short names everywhere.
  App.prototype.topicList = function () {
    const groups = this.groups().map((g) => ({ key: g.name, name: TOPICS[g.name] && TOPICS[g.name].name ? TOPICS[g.name].name : tx(g.name), decks: g.decks }));
    const packs = this.packs().map((p) => ({ key: "pack:" + p.id, name: tx(p.name), decks: p.decks }));
    const first = homeDefault(this).map((k) => groups.find((g) => g.key === k)).filter(Boolean);
    return first.concat(groups.filter((g) => first.indexOf(g) < 0), packs);
  };
  // A topic's poster: its colour, its picture breaking out of the corner, its name; on the home, a line of what's in it.
  App.prototype.poster = function (t, home) {
    const look = TOPICS[t.key] || { icon: t.decks[0] && t.decks[0].id, c: "#4B2FD0", lip: "#2A1788" };
    const pic = s("svg", { class: "pic", viewBox: "0 0 64 64", fill: "currentColor", "aria-hidden": "true" });
    pic.innerHTML = (root.TriviwIcons || {})[look.icon] || "";
    return h("button", { class: "ru-poster", type: "button", role: "listitem", "data-topic": t.key, style: "--c:" + look.c + ";--lip:" + look.lip, onclick: () => this.topic(t.key) },
      h("span", { class: "art", "aria-hidden": "true" }, pic), h("span", { class: "ct", text: I.num(t.decks.length) }), h("b", { class: "nm", text: t.name }),
      // his Round 25 pick: the home's four posters say what's in them ("Stars, Oscars"); elsewhere the count's word
      // A hyphen inside a word never ends a line ("K-/pop"): the line keeps it whole with a non-breaking hyphen.
      h("span", { class: "ln", text: home && look.line ? look.line.replace(/(\p{L})-(\p{L})/gu, "$1\u2011$2") : tx("Categories") }));
  };

  // A topic's page: its categories, as the category cards. A category opens the sheet.
  App.prototype.topic = function (key) {
    const t = this.topicList().find((x) => x.key === key);
    if (!t) { this.home(); return; }
    this.topicNow = key;
    const level = this.level(), groups = this.groups();
    const groupOf = (dk) => groups.find((x) => x.decks.indexOf(dk) >= 0) || groups[0];
    // Round 28 (design review A8): a header band in the topic's colour, its drawing and how many categories, instead of a
    // short grid over an empty page.
    const look = TOPICS[key] || { icon: t.decks[0] && t.decks[0].id, c: "#4B2FD0" };
    const pic = s("svg", { class: "pic", viewBox: "0 0 64 64", fill: "currentColor", "aria-hidden": "true" });
    pic.innerHTML = (root.TriviwIcons || {})[look.icon] || "";
    this.page("topic", null, [
      pageHead(t.name, () => this.home()),
      h("div", { class: "ru-tband", style: "--c:" + look.c }, pic, h("b", { class: "ct", text: I.num(t.decks.length) }), h("span", { class: "ln", text: tx("Categories") })),
      h("div", { class: "ru-tgrid", "data-topic": key }, t.decks.map((dk) => this.catButton(dk, level, groupOf(dk))))
    ]);
    this.fitCatNames();
  };
  // Every topic, a mix of all of them, and a search over every category.
  App.prototype.topics = function () {
    this.topicNow = null;
    const f = this.find || (this.find = { q: "", open: false });
    const grid = this.categoryGrid(this.way(), this.level());
    const posters = h("div", { class: "ru-posters all" }, this.topicList().map((t) => this.poster(t, false)));
    const mix = h("button", { class: "ru-hrow ru-mixrow", type: "button", "data-act": "mix", onclick: () => this.playSheet(null) },
      icon(PATH.dice, 22, "currentColor", 2.3), h("span", { text: tx("Mix of every topic") }), icon(PATH.next, 16, "currentColor", 2.6));
    const show = (q) => { f.q = q; grid.filter(q); grid.el.hidden = !q.trim(); posters.hidden = mix.hidden = !!q.trim(); };
    const search = h("input", { type: "search", class: "ru-search-in", enterkeyhint: "search", autocomplete: "off", placeholder: tx("Search {cats}", { cats: plural(this.decks.length, "category", "categories") }), "aria-label": tx("Search categories"),
      oninput: (e) => show(e.target.value) });
    search.value = f.q;
    this.page("topics", null, [
      pageHead(tx("All topics"), () => this.home()),
      h("label", { class: "ru-search" }, icon(PATH.search, 18, "currentColor", 2.4), search),
      mix, posters, grid.el
    ]);
    show(f.q || "");
    this.fitCatNames();
    this.fitPosters();
  };
  // Where a page reached from the home goes back to.
  App.prototype.catalog = function () { this.topics(); };

  /* The sheet (his pick A, 11 Nov 2026: category first, then how to play): the three ways, each with its one line, the
   * difficulty, and Play. Trivia and the level you last played are already chosen; a new player's first games are on
   * Easy. The difficulty is the colour of everything now (his ruling: the colour that followed the mode follows the
   * difficulty): choosing one spreads its colour from the button you pressed. `dk` null: a mix of every category. */
  // so: { daily, go(way, level) } for today's puzzle (13 Nov 2026: "once someone clicks on Play, they should be able to choose
  // the difficulty and the mode for today's puzzle").
  App.prototype.playSheet = function (dk, from, so) {
    /* Round 23, his words (14 Nov 2026): "when I open a game, cursor/highlight will always be on Rush from the start. Rush is
     * our primary game mode ... Classic needs to be highlighted as 'new' always". So the sheet opens on Rush every time
     * (Round 21's pick G, today's Play opening on the other mode, and the remembered way are retired here), and Rank always
     * carries New (Round 21's pick D, New only on a mode not yet played, becomes this). */
    let way = "rush", lvl = this.level(), close;
    // Round 28: New only on a way this player hasn't played yet (Rank's "always New" kept its purpose, drawing Rush players
    // to Rank, but read as a mistake to anyone who had played it); the four new ways for their first two weeks.
    const triedAny = (k) => Object.values(this.tried()).some((t) => t && t[k]) || this.history().some((x) => x.m === k || (k === "classic" && x.m === "daily"));
    const fresh = (k) => !triedAny(k) && (k === "classic" || (WAYS[k] && WAYS[k].fresh && WAYS[k].fresh()));
    const head = h("div", { class: "hd" },
      dk ? this.thumb(dk, 44) : h("span", { class: "ru-win" }, art("mix", 44)),
      h("div", { class: "t" }, so && so.daily ? h("small", { class: "ru-pskicker", text: tx("Today's puzzle") }) : null, h("h3", { id: "ru-ps-title", text: dk ? dk.name : tx("Mix of every topic") }), dk && dk.top && dk.bottom ? h("span", { class: "sub", text: rangeOf(dk) }) : null, dk && dk.scope ? h("span", { class: "sub ru-scope", text: dk.scope }) : null),
      h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3)));
    const ways = h("div", { class: "ru-psways", role: "radiogroup", "aria-label": tx("How to play") });
    const lvls = h("div", { class: "ru-pslvls", role: "radiogroup", "aria-label": tx("Difficulty") });
    // Today's puzzle is played in Rush or Rank (it's the same for everyone); a category offers every way (Round 27).
    // Round 28 (his note: "When I click on today's challenge I see 2 game modes ... other topics [have] all"): every way, everywhere.
    const wayKeys = Object.keys(WAYS);
    const drawWays = () => ways.replaceChildren.apply(ways, wayKeys.map((k) => h("button", { class: "ru-psway", type: "button", role: "radio", "aria-checked": String(k === way), "data-way": k,
      onclick: () => { way = k; drawWays(); if (ways.isConnected) { fitAlike(ways.querySelectorAll(".ru-psway:not([data-way=rush]) .tx b"), 10.5); ways.querySelectorAll(".ru-psway[data-way=rush] .tx b").forEach((n) => fitName(n, 12)); } this.tick(); } }, h("span", { class: "pic" }, art(WAYS[k].art, 30)), h("span", { class: "tx" }, h("b", { text: WAYS[k].name })),
      fresh(k) ? h("span", { class: "ru-newtag", text: tx("New") }) : null)));
    const drawLvls = () => {
      lvls.replaceChildren.apply(lvls, Object.keys(E.LEVELS).map((l) => h("button", { class: "ru-pslvl", type: "button", role: "radio", "aria-checked": String(l === lvl), "data-level": l,
      onclick: (e) => { if (l === lvl) return; lvl = l; this.st.set("level", l); drawLvls(); this.recolour(e.currentTarget); this.say(tx("Difficulty: {level}", { level: LEVEL_NAMES[l] })); } },
      h("b", { text: LEVEL_NAMES[l] }), h("small", { text: LEVEL_TEXT[l] }))));
      if (lvls.isConnected) lvls.querySelectorAll("b, small").forEach((n) => fitName(n, 9.5)); // redrawn after a tap: fitted again
    };
    drawWays(); drawLvls();
    const go = (e) => {
      this.st.set("way", way);
      close();
      if (so && so.go) so.go(way, lvl); else if (dk) this.playCategory(dk, e && e.currentTarget); else this.playMix();
    };
    const panel = h("section", { class: "ru-sheet ru-psheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-ps-title" },
      h("div", { class: "grab", "aria-hidden": "true" }), head,
      dk ? this.albumRow(dk, () => { close(); this.album(dk, () => { this.home(); this.playSheet(dk, null, so); }); }) : null,
      h("p", { class: "ru-pslabel", text: tx("Mode") }), ways,
      h("p", { class: "ru-pslabel", text: tx("Difficulty") }), lvls,
      h("button", { class: "ru-btn ru-btn-primary ru-psplay", type: "button", "data-act": "play", text: tx("Play"), onclick: go }),
      this.together && !(so && so.daily) ? h("button", { class: "ru-btn ru-btn-friend", type: "button", "data-act": "together", onclick: () => { close(); this.together({ mode: way === "rush" || way === "classic" ? way : "rush", deck: dk ? dk.id : null, back: () => this.playSheet(dk, from) }); } }, icon(PATH.friends, 20, "currentColor", 2.3), h("span", { text: tx("Play with a friend") })) : null);
    close = this.overlay(panel, null, false);
    // A long word ("Малоизвестные" on a 320 phone) gets a little smaller, never cut.
    // A long word gets smaller rather than broken (the 27 Nov sweep, 320 px: "Einwohnerzah|l", "Auswahlrunde" past its chip).
    const fitLevels = () => {
      panel.querySelectorAll(".ru-pslvl b, .ru-pslvl small").forEach((n) => fitName(n, 9.5));
      fitAlike(panel.querySelectorAll(".ru-psway:not([data-way=rush]) .tx b"), 10.5); // one size for the row
      panel.querySelectorAll(".ru-psway[data-way=rush] .tx b").forEach((n) => fitName(n, 12)); // Rush's own, bigger
      const t = panel.querySelector("#ru-ps-title"); if (t) fitName(t, 17);
    };
    fitLevels(); requestAnimationFrame(fitLevels);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLevels);
    const play = panel.querySelector(".ru-psplay");
    if (play) play.focus({ preventScroll: true });
  };
  // The world takes the new difficulty's colour, spreading from the button pressed (the way it once did for the mode).
  App.prototype.recolour = function (from) {
    const go = () => this.skin(this.el.dataset.mode || this.way());
    buzz(7);
    const l = this.level();
    this.tone(l === "hard" ? 660 : l === "easy" ? 520 : 392, 150, 0.05, "sine", l === "hard" ? 990 : l === "easy" ? 780 : 523);
    if (!document.startViewTransition || this.reduce) { go(); return; }
    const box = from ? from.getBoundingClientRect() : null, x = box ? box.left + box.width / 2 : root.innerWidth / 2, y = box ? box.top + box.height / 2 : 120;
    const doc = document.documentElement, end = () => doc.classList.remove("ru-wipe");
    doc.classList.add("ru-wipe");
    const vt = document.startViewTransition(go);
    vt.ready.then(() => {
      const r = Math.hypot(Math.max(x, root.innerWidth - x), Math.max(y, root.innerHeight - y));
      doc.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] }, { duration: 460, easing: "cubic-bezier(.3,.6,.2,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
    vt.finished.then(end, end);
  };

  // A category's name that needs more room than its (smaller since Round 10) card: a little smaller, never cut, in any language.
  // Run again once the fonts are in (a name measured in the stand-in font can grow when the real one arrives); a name too long
  // even at the smallest size gets a taller name strip on its card, the window a little shorter, rather than a cut.
  App.prototype.fitCatNames = function () {
    const over = (n) => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1;
    const run = () => this.el.querySelectorAll(".ru-cat-name").forEach((n) => {
      const card = n.closest(".ru-cat");
      if (card) card.classList.remove("tall");
      n.style.fontSize = "";
      if (!over(n)) return;
      fitName(n, 10.5);
      if (over(n) && card) { card.classList.add("tall"); fitName(n, 10.5); }
    });
    requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };
  // Back to the page a game was opened from.
  App.prototype.goBack = function () {
    if (this.from === "streakpage" && this.streakPage) this.streakPage(); else this.home();
  };

  /* Round 9 (his yes to the research): a brand-new player's first 3 games are on Easy, then Medium, unless they choose
   * a difficulty themselves. "starter" marks a device that had never played when this arrived; nobody else changes. */
  App.prototype.isStarter = function () { return !!this.st.get("starter", false) && (this.st.get("stats", {}).games || 0) < 3; };
  /* Round 29 (his pick, 27 Nov 2026: "The climb definitely"): no level to choose. Every new game climbs (src/engine.js,
   * LEVELS.climb): well known and far apart first, closer and less known as the player gets it right. A level saved before
   * stays only in the bests it earned. */
  App.prototype.level = function () { return "climb"; };

  // Best streaks are kept per level; Medium keeps the one saved before levels existed.
  App.prototype.bestFor = function (level) {
    return this.st.get("best:" + level, level === "normal" ? this.st.get("best", 0) : 0);
  };
  // And per category at each level: these are what the medals show.
  App.prototype.deckBest = function (level, id) {
    return this.st.get("best:" + level + ":" + id, 0);
  };

  App.prototype.quickPlay = function () {
    const list = this.soloMix();
    this.start(list[Math.floor(Math.random() * list.length)], false);
  };

  /* His note, 10 Nov 2026: "The most common or easy to rank categories most accessible rest down". Within every subject the
   * categories most people can place without knowing a number come first; the rest follow by how many tiles are well known. */
  const EASY = ["height", "calories", "speed", "population", "followers", "transfers", "price", "ytsubs", "worldcupgoals", "cricketruns", "area", "weight", "birthdays", "distance", "animalweight", "temperature", "space", "olympics", "nbapoints", "networth", "elevation", "rivers"];
  const easeOf = (d) => { const i = EASY.indexOf(d.id); if (i >= 0) return i; const n = d.count || (d.cards || []).length || 1; const k = d.known1 !== undefined ? d.known1 : (d.cards || []).filter((c) => c.known === 1).length; return 100 + Math.round(100 * (1 - k / n)); };
  // Round 25: inside a topic, the categories your region knows well come first, those it barely knows last (a deck's fam:
  // how many of its tiles are well known there, in hundredths); within a band, what your region knows MORE than the others
  // do comes first (cricket in India, the NBA in the US, football clubs in Europe), then his 10 Nov order above.
  const band = (d, r) => { const f = r && d.fam ? d.fam[r] : undefined; return f === undefined ? 1 : f >= 30 ? 0 : f >= 10 ? 1 : 2; };
  const own = (d, r) => { if (!r || !d.fam || d.fam[r] === undefined) return 0; const o = ["in", "eu", "us"].filter((x) => x !== r); return d.fam[r] - (d.fam[o[0]] + d.fam[o[1]]) / 2; };
  const byEase = (list, r) => list.slice().sort((a, b) => band(a, r) - band(b, r) || own(b, r) - own(a, r) || easeOf(a) - easeOf(b));
  App.prototype.groups = function () {
    const order = (this.o.groupOrder || GROUP_ORDER).slice();
    this.decks.forEach((d) => { const g = d.group || "More"; if (order.indexOf(g) < 0) order.push(g); });
    const r = this.region();
    return order.map((g, i) => ({ name: g, i: i, decks: byEase(this.decks.filter((d) => (d.group || "More") === g), r) })).filter((g) => g.decks.length);
  };
  /* The fan packs (his picks, 10 Nov 2026: "Cricket, Bollywood, Football, K-pop"): each its own tab next to Sport, and a
   * link (?pack=cricket) that opens on it, to share where those fans gather. */
  const PACK_NAMES = { cricket: "Cricket", football: "Football", bollywood: "Bollywood", kpop: "K-pop" }; // i18n-keys
  App.prototype.packs = function () {
    return Object.keys(PACK_NAMES).map((id) => [id, PACK_NAMES[id]]).map(([id, name]) => ({ id: id, name: name, decks: byEase(this.decks.filter((d) => (d.packs || []).indexOf(id) >= 0)) })).filter((p) => p.decks.length >= 2); // one category is not a topic (Bollywood since its others were retired: it lives in Film and TV)
  };

  // ---- the one game, three ways to play -----------------------------------------------------

  /* Two ways to play (his words, 11 Nov 2026: "Only two modes. Classic and Rush. Rush is not a timed classic. Rather this
   * third mode with timer will be rush"): "classic" is the path, three mistakes and you're out; "rush" is the two cards
   * against a clock (its screen keeps the inside name "tot"). The timed path and the untimed two cards are gone; a way
   * saved before then ("tot") is Rush now. */
  // Rush first, and a player who has never picked one starts on Rush (his picks, 13 Nov 2026: "Shift rush to top and
  // classic lower when selecting"; Rush ticked for someone new). After that, the way they last picked.
  const WAYS = {
    rush: { art: "rush", get name() { return tx("Rush"); }, get line() { return tx("How many in 60 seconds?"); } },
    // Round 23 (his words, 14 Nov 2026): "Rename Classic to Rank". The id stays "classic" inside the game and its links.
    classic: { art: "classic", get name() { return tx("Rank"); }, get line() { return tx("Drag and drop them into order"); } } // his pick B, 14 Nov 2026
  };
  const wayName = (w) => (WAYS[w === "tot" ? "rush" : w] || WAYS.classic).name;
  App.prototype.way = function () { const w = this.st.get("way", "rush"); return w === "tot" ? "rush" : WAYS[w] ? w : "rush"; };
  /* The whole app wears the world of the difficulty (his ruling, 11 Nov 2026: the colour that followed the mode follows the
   * difficulty now): Easy teal, Medium purple, Hard crimson, the three colours he picked in Round 10. A game wears its own
   * difficulty (today's puzzle is Medium); a page wears the one chosen. The home is white. `w` is still the mode: some
   * screens differ by mode, never in colour. */
  App.prototype.skin = function (w) {
    const el = this.el;
    el.dataset.mode = w;
    const lv = this.playLvl || this.level();
    el.dataset.world = lv === "climb" ? this.stageNow || "easy" : lv; // the climb wears the stage it has reached
    this.ramp = null;
    if (!this.o.page) return; // set inside someone else's page, the game colours only itself
    const cs = getComputedStyle(el), c = (el.dataset.state === "home" ? cs.getPropertyValue("--ru-home-bg") : cs.getPropertyValue("--ru-page")).trim();
    if (!c) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", c);
    document.documentElement.style.background = c; // what shows past the page's edge, and under a bounce
    if (document.body) document.body.style.background = c;
  };
  // What you press grows into the game. Only where the browser can do it smoothly; never in the way.
  App.prototype.zoom = function (from, go) {
    if (this.el.dataset.state === "home") this.homeY = root.scrollY;
    if (!document.startViewTransition || this.reduce || !from || document.hidden) { go(); return; }
    from.style.viewTransitionName = "ru-zoom";
    const vt = document.startViewTransition(() => {
      from.style.viewTransitionName = "";
      go();
      const g = this.el.querySelector(".ru-game, .ru-x");
      if (g) g.style.viewTransitionName = "ru-zoom";
    });
    const clear = () => { const g = this.el.querySelector(".ru-game, .ru-x"); if (g) g.style.viewTransitionName = ""; };
    vt.finished.then(clear, clear);
  };
  // A category, the way chosen on the home.
  App.prototype.playCategory = function (dk, from) {
    this.st.set("recent", [dk.id].concat(this.st.get("recent", []).filter((id) => id !== dk.id)).slice(0, 8));
    const w = this.way();
    this.zoom(from, () => {
      if (this.playWay && this.playWay(w, dk)) return; // Round 27: Survival, Fastest Finger, Groups, Real or fake (src/modes.js)
      if (w === "rush" && this.tot) this.tot({ deck: dk });
      else this.start(dk, false);
    });
  };
  // Every category at once: in Classic that is the World Tour, in Rush a new category each pair.
  App.prototype.playMix = function () {
    if (this.el.dataset.state === "home") this.homeY = root.scrollY;
    if (this.playWay && this.playWay(this.way(), null)) return;
    if (this.way() === "rush" && this.tot) this.tot({}); else this.startTour();
  };
  // Rush's bests start again on 11 Nov 2026 ("rush2"): the old Rush was the path against a clock, a different game.
  App.prototype.bestIn = function (w, level, scope) {
    if (w === "rush") return this.st.get("rush2:best:" + level + ":" + scope, 0);
    return scope === "all" ? this.tourBest(level) : this.deckBest(level, scope);
  };


  /* What a search can find a category by: its name and what it measures, its subject, words people type for it ("football",
   * "movies"), and the names on its tiles, so "Messi" or "Marvel" finds the categories they're in. */
  const WORDS = { Sport: "sport sports", "Film and TV": "film films movie movies cinema tv television bollywood", Music: "music song songs singer album",
    Games: "game games video gaming", Celebrities: "celebrity celebrities famous people star stars", World: "world country countries city cities place places",
    History: "history old dates year years", "Nature and science": "nature science animal animals space planet", "Food and drink": "food drink drinks eat",
    "Everyday things": "everyday things money price" };
  const DECK_WORDS = { transfers: "football soccer transfer", cricketruns: "cricket ipl", olympics: "olympic olympics medal gold", nbapoints: "basketball nba",
    tennisprize: "tennis", f1points: "formula one f1 racing cars", stadiums: "football soccer stadium", boxoffice: "marvel hollywood box office", followers: "instagram",
    streams: "spotify", gamesales: "playstation nintendo xbox", population: "people",
    iplruns: "cricket ipl t20", iplauction: "cricket ipl auction t20", cricketgrounds: "cricket stadium ground", worldcupgoals: "football soccer world cup fifa",
    clubfollowers: "football soccer club instagram", clubsfounded: "football soccer club", bollywoodstars: "bollywood hindi india indian instagram",
    bollywoodviews: "bollywood hindi india indian youtube song", bollywoodyears: "bollywood hindi india indian film movie", indiabox: "bollywood india indian box office",
    kpopviews: "kpop k-pop korea korean youtube", kpopfollowers: "kpop k-pop korea korean instagram", kpopdebut: "kpop k-pop korea korean band",
    mvviews: "youtube music video", ytsubs: "youtube youtuber", tours: "concert tour music", pokemon: "pokemon nintendo game" };
  App.prototype.findWords = function (dk, group) {
    return [dk.name, dk.property || "", tx(group.name), WORDS[group.name] || "", DECK_WORDS[dk.id] || "", (dk.cards || []).map((c) => c.label).join(" ")].join(" ").toLowerCase();
  };

  App.prototype.categoryGrid = function (w, level) {
    const groups = this.groups();
    const cards = [], sections = [];
    const regions = groups.map((g) => {
      const row = h("div", { class: "ru-shelf" }, g.decks.map((dk) => { const b = this.catButton(dk, level, g, w); cards.push(b); return b; }));
      const sec = h("section", { class: "ru-region", "data-group": g.name, "aria-label": tx(g.name) }, h("div", { class: "ru-region-head" }, h("h3", { class: "ru-region-name", text: tx(g.name) })), row);
      sections.push(sec);
      return sec;
    });
    const empty = h("p", { class: "ru-empty", role: "status" });
    const el = h("div", { class: "ru-regions" }, regions, empty);
    const filter = (q) => {
      q = (q || "").trim().toLowerCase();
      let shown = 0;
      el.classList.toggle("searching", !!q);
      cards.forEach((b) => { const ok = !q || b.dataset.find.indexOf(q) >= 0; b.hidden = !ok; if (ok) shown++; });
      sections.forEach((sec) => { sec.hidden = !sec.querySelector(".ru-cat:not([hidden])"); });
      empty.textContent = shown ? "" : tx("No category matches “{q}”", { q: q });
    };
    return { el: el, filter: filter };
  };

  // A category's card: its own colours and a big drawing in a window, its name below; once won, a medal.
  // No examples, no number (his ruling, 7 Nov 2026).
  App.prototype.catButton = function (dk, level, group, w, quick) {
    w = w || this.way();
    const best = this.bestIn(w, level, dk.id), medal = w === "classic" ? MEDALS.find(([n]) => best >= n) : w === "rush" ? (RUSH_MEDALS[level] || RUSH_MEDALS.normal).find(([n]) => best >= n) : null;
    return h("button", { class: "ru-cat" + (dk.cv && this.picsOn() ? " has-cover" : ""), type: "button", "data-deck": dk.id, "data-group": group.name, "data-find": this.findWords(dk, group), style: root.TriviwArt.skin(root.TriviwArt.has(dk.id) ? dk.id : "mix").css,
      "aria-label": dk.name + (dk.top && dk.bottom ? ": " + rangeOf(dk) : "") + (best ? ", " + (w === "rush" ? tx("best {n} right in Rush", { n: best }) : tx("best {n} in a row", { n: best })) + (medal ? ", " + medalName(medal[1]) : "") : ""),
      "data-quick": quick ? "true" : null, onclick: (e) => this.playSheet(dk, e.currentTarget) },
      win(dk.id, 64), this.coverOf(dk),
      h("span", { class: "ru-cat-name", "data-long": dk.name.length > (I.lang === "en" ? 17 : 13) ? "true" : null, text: dk.name }),
      medal ? h("span", { class: "ru-medal", "data-m": medal[1], text: String(best) }) : this.isNew(dk) ? h("span", { class: "ru-newtag", text: tx("New") }) : null);
  };
  /* Round 26, pictures on cards (his tester: "instead of 'just' sorting text"; his pick: "After launch, pictures first").
   * A photo of the thing itself, free-licence from Wikimedia Commons and credited (Settings, Picture credits), one size
   * in one box so it never hints at the number. They switch on by themselves on PICS_FROM, the day after his launch post;
   * Settings, Pictures on cards, turns them on or off. The app loads them from the site (they aren't in its download). */
  // His pick at STOP 2 (26 Nov): pictures switch on with Round 27's release (he moved his post), not on 2 Dec.
  const PICS_FROM = "2026-11-26", PICS_SITE = "https://playskala.vercel.app/";
  App.prototype.picsOn = function () { const p = this.st.get("pics", null); return p === null ? E.utcDay() >= PICS_FROM : p === true; };
  App.prototype.pic = function (card, deckId, cls) {
    if (!card || !card.pic || !deckId || !this.picsOn()) return null;
    const app = root.TriviwNative && root.TriviwNative.on;
    const img = h("img", { class: "ru-pic" + (cls ? " " + cls : ""), src: (app ? PICS_SITE : "") + "pics/" + deckId + "/" + card.id + ".webp", alt: "", decoding: "async", draggable: "false" });
    img.addEventListener("error", () => img.remove());
    // Round 27 (A3): the photo fades in over its own average colour (the card behind it) once it has loaded.
    const shown = () => img.classList.add("in");
    if (img.complete && img.naturalWidth) shown(); else img.addEventListener("load", shown, { once: true });
    return img;
  };
  /* Big Picture (Round 27): what sits behind a card's photo, or stands in for it. The photo's own average colour (the
   * build writes it as card.pic, "#rrggbb") shows while the photo loads; with no photo, the category's colours (src/art.js)
   * give the card its colour and drawing. */
  App.prototype.picStyle = function (card, deckId) {
    const k = root.TriviwArt.has(deckId) ? deckId : "mix", sk = root.TriviwArt.skin(k).css;
    return sk + (card && typeof card.pic === "string" && /^#[0-9a-f]{6}$/i.test(card.pic) && this.picsOn() ? ";--pc:" + card.pic : "");
  };
  /* The top of an end panel (Round 27, Big Picture): the photo of the game's best thing, or its category's colour and
   * drawing, with a small line naming the game ("RUSH · HEIGHT"). The score sits over its lower edge (the stylesheet). */
  App.prototype.endPhoto = function (card, deckId, kicker) {
    const img = card && deckId ? this.pic(card, deckId, "ru-endpic") : null, k = root.TriviwArt.has(deckId) ? deckId : "mix";
    return h("div", { class: "ru-end-photo " + (img ? "has-pic" : "no-pic"), "aria-hidden": "true", style: this.picStyle(card, deckId) },
      img || h("span", { class: "ru-end-artbig" }, art(k, 120)),
      h("span", { class: "ru-end-kicker", text: (kicker || []).filter(Boolean).join(" \u00B7 ") }),
      img && card ? h("span", { class: "ru-end-what", text: card.label }) : null);
  };
  // Round 28 (design review A6: one picture per category everywhere): a small square of the category's cover photo, over
  // its window (the drawing shows until the photo is in, and stays where there is none).
  App.prototype.thumb = function (dk, size) {
    const cover = dk ? this.coverOf(dk) : null;
    return h("span", { class: "ru-thumb" + (cover ? " has-cover" : ""), "aria-hidden": "true" }, win(dk ? dk.id : "mix", size), cover);
  };
  // A category's cover photo (Round 27, his yes to photos on category cards): the region's own pick, else the world's.
  App.prototype.coverOf = function (dk) {
    if (!dk || !dk.cv || !this.picsOn()) return null;
    const r = this.region(), id = (r && dk.cv[r]) || dk.cv.w, app = root.TriviwNative && root.TriviwNative.on;
    const img = h("img", { class: "ru-pic ru-cover", src: (app ? PICS_SITE : "") + "pics/" + dk.id + "/" + id + ".webp", alt: "", decoding: "async", loading: "lazy", draggable: "false" });
    img.addEventListener("error", () => { const c = img.closest(".has-cover"); if (c) c.classList.remove("has-cover"); img.remove(); });
    const shown = () => img.classList.add("in");
    if (img.complete && img.naturalWidth) shown(); else img.addEventListener("load", shown, { once: true });
    return img;
  };
  App.prototype.picCredits = async function (back) {
    let list = {};
    try { const r = await fetch(new URL("dist/pics-credits.json", document.baseURI)); if (r.ok) list = await r.json(); } catch (e) { /* offline: an empty list */ }
    // Round 28: a retired category's pictures still show on its past days, so its credits stay; its tiles load here.
    const gone = (this.allDecks || []).filter((d) => d.gone && !(d.cards && d.cards.length));
    if (gone.length && this.loadGone) { await Promise.all(gone.map((d) => this.loadGone(d).catch(() => null))); this.cardMap = null; }
    const byDeck = new Map();
    // Round 28: a category's own cover ("<category>-cover") is listed under the category, by its name.
    const ownCover = (id) => { const d = /-cover$/.test(id) && (this.allDecks || this.decks).find((x) => x.id + "-cover" === id); return d ? { c: { label: d.name }, d: d } : null; };
    Object.keys(list).forEach((id) => { const hit = this.cardMap && this.cardMap.get(id) || this.findCard(id) || ownCover(id); if (hit) { if (!byDeck.has(hit.d)) byDeck.set(hit.d, []); byDeck.get(hit.d).push([hit.c, list[id]]); } });
    this.page("credits", null, [
      pageHead(tx("Picture credits"), back || (() => this.settings())),
      // Round 27: the crop said once (the licences ask for changes to be marked), and where to ask for a removal.
      h("p", { class: "ru-creditnote", text: tx("Every picture is cropped to a square and resized") }),
      this.o.reportEmail ? h("p", { class: "ru-creditnote" }, rich("To ask for a picture to be removed or corrected, write to {email}", { email: h("a", { href: "mailto:" + this.o.reportEmail, text: this.o.reportEmail }) })) : null,
      h("div", { class: "ru-credits" }, [...byDeck.entries()].map(([d, rows]) => h("section", null, h("h2", { class: "ru-label", text: d.name }),
        h("ul", null, rows.map(([c, x]) => h("li", null, h("b", { text: c.label }), " ", h("a", { href: x.page, target: "_blank", rel: "noopener", text: x.author + ", " + x.licence }))))))) ]);
  };
  App.prototype.findCard = function (id) {
    if (!this.cardMap) { this.cardMap = new Map(); (this.allDecks || this.decks).forEach((d) => d.cards.forEach((c) => this.cardMap.set(c.id, { c: c, d: d }))); }
    return this.cardMap.get(id) || null;
  };
  /* Round 26, the album (the research: progress you already hold, 19% to 34% completion; the goal gradient): every card
   * you've got right, kept per category, card by card ({ height: { "12": 1 } }, so two phones' albums join on a save).
   * "38 of 60" on the category's sheet, and a page of the cards you know, highest first. Past 80%, the cards you haven't
   * met come up more often (as missed tiles do), so the last few never stall. */
  App.prototype.albumAdd = function (deck, ids) {
    if (!deck || deck === "all") return;
    const a = this.st.get("album", {}), m = a[deck] || (a[deck] = {});
    let added = false;
    ids.forEach((id) => { const k = String(id).slice(deck.length + 1); if (k && !m[k]) { m[k] = 1; added = true; } });
    if (added) this.st.set("album", a);
  };
  App.prototype.albumOf = function (dk) {
    const m = (this.st.get("album", {}) || {})[dk.id] || {}, ids = dk.cards && dk.cards.length ? new Set(dk.cards.map((c) => c.id)) : null;
    return new Set(Object.keys(m).map((k) => dk.id + "-" + k).filter((id) => !ids || ids.has(id))); // only cards still in it
  };
  App.prototype.albumUnmet = function (dk) {
    const got = this.albumOf(dk), cards = dk.cards || [];
    return cards.length && got.size >= 0.8 * cards.length ? cards.filter((c) => !got.has(c.id)).map((c) => c.id) : [];
  };
  App.prototype.albumRow = function (dk, open) {
    const n = (dk.cards || []).length || dk.count || 0, got = Math.min(this.albumOf(dk).size, n);
    if (!n || !got) return null;
    return h("button", { class: "ru-albumrow", type: "button", "data-act": "album", onclick: open },
      h("b", { text: tx("Album") }), h("span", { class: "n", text: tx("{a} of {b}", { a: I.num(got), b: I.num(n) }) }),
      h("i", { class: "bar", "aria-hidden": "true" }, h("b", { style: "width:" + Math.round((100 * got) / n) + "%" })), icon(PATH.next, 16, "currentColor", 2.4));
  };
  App.prototype.album = function (dk, back) {
    if (this.needCards(dk)) { this.whenCards(() => this.album(this.deckById(dk.id) || dk, back), dk); return; }
    const got = this.albumOf(dk), cards = (dk.cards || []).filter((c) => got.has(c.id)).sort((a, b) => b.value - a.value), left = (dk.cards || []).length - cards.length;
    this.page("album", null, [
      pageHead(dk.name, back || (() => this.home())),
      h("p", { class: "ru-albumsum" }, h("b", { text: tx("Album") }), " ", tx("{a} of {b}", { a: I.num(cards.length), b: I.num((dk.cards || []).length) })),
      h("div", { class: "ru-albumgrid" }, cards.map((c) => h("div", { class: "ru-albumcard", "data-card": c.id }, this.pic(c, dk.id),
        h("b", { text: c.label }), h("span", { class: "v", text: E.format(c.value, dk.format) })))),
      left > 0 ? h("p", { class: "ru-albumleft", text: tx("{n} more to find", { n: I.num(left) }) }) : null
    ]);
  };
  // A category added in the last two weeks and not yet played here (Round 26: 24 new categories mustn't hide).
  App.prototype.isNew = function (dk) {
    if (!dk.added) return false;
    const days = (Date.parse(E.utcDay() + "T00:00:00Z") - Date.parse(dk.added + "T00:00:00Z")) / 86400000;
    return days >= 0 && days < 14 && !Object.keys(this.tried(dk.id)).length;
  };

  /* Today's puzzle (his pick, 11 Nov 2026): a peek at the puzzle itself, its first three tiles waiting on the path with
   * their numbers hidden, then its name, what it orders, and Play. Once played: the numbers, your score, Share. */
  /* Today's puzzle, his pick D of 13 Nov 2026 ("hand of cards ... make it shorter so that the topics are easily visible"):
   * three of the day's tiles fanned like cards, the category and its two ends, Play. Play opens the choice every category
   * has (Classic or Rush, the difficulty). The first game finished in today's category is the day's result. */
  App.prototype.todayCard = function (streakLine) {
    const day = E.utcDay(), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
    const result = this.st.get("daily:" + day, null), shown = (result && this.deckById(result.deck)) || deck;
    const going = !result && this.dailyGoing(day, deck);
    const peek = this.dailyPeek(day, deck), open = result && (result.mode === "classic" || !result.mode);
    // Today's tiles not here yet (a dropped request, or offline on a new day): three blank tiles hold the card's shape until
    // every tile has come in and the home is drawn again (found 13 Nov 2026: the card broke the whole game instead).
    // Big Picture (Round 27): the three tiles are photo tiles (the category's colour where a tile has no photo).
    const fan = h("div", { class: "ru-tfan", "aria-hidden": "true" }, (peek.length === 3 ? peek : [null, null, null]).map((c, i) => { const img = c ? this.pic(c, deck.id) : null; return h("span", { class: "tc " + (img ? "has-pic" : "no-pic"), "data-i": String(i), style: c ? this.picStyle(c, deck.id) : null },
      img, h("i", { text: c && open ? E.format(c.value, deck.format) : "?" }), h("em", { class: "fig", text: "0" + (i + 1) }), h("b", { text: c ? c.label : "" })); }));
    const ends = shown.top && shown.bottom ? h("span", { class: "sub ru-tends" }, h("span", { class: "hi", text: shown.top }),
      icon("M3 12h17M15 6.5l5.5 5.5-5.5 5.5", 16, "currentColor", 2.6), h("span", { text: shown.bottom })) : h("span", { class: "sub", text: shown.name });
    const score = result ? (result.mode === "rush" || result.mode === "survival" || !result.length ? tx("{n} right", { n: result.score }) : tx("{a} of {b}", { a: result.score, b: result.length })) : null;
    const btn = result
      ? h("div", { class: "ru-todaybtns" },
          h("button", { class: "ru-btn ru-todayshare", type: "button", "data-act": "daily-share", "aria-label": tx("Share"), title: tx("Share"), onclick: (e) => this.share(this.dailyShare(no, shown, result), e.currentTarget) }, icon(PATH.share, 20, "currentColor", 2.4)),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-play": "daily-again", text: tx("Play"), "aria-label": tx("Play today's puzzle again"), onclick: () => this.dailySheet(true) }))
      : h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-play": "daily", text: going ? tx("Continue") : tx("Play"),
          "aria-label": going ? tx("Continue today's puzzle: {deck}", { deck: deck.name }) : tx("Play today's puzzle: {deck}", { deck: deck.name }),
          onclick: () => (going ? this.start(deck, true, { level: going }) : this.dailySheet(false)) });
    // Round 28's look (his pick A): a kicker with the puzzle's number, and the number again as a huge quiet figure behind.
    return h("section", { class: "ru-today ru-tcard" + (result ? " done" : ""), "aria-label": tx("Today's puzzle"), style: this.picStyle(null, shown.id) },
      h("span", { class: "ru-tghost", "aria-hidden": "true", text: String(no) }),
      h("p", { class: "ru-tkick" }, h("b", { text: tx("Today") }), h("span", { text: tx("No. {n}", { n: no }) })), fan,
      // His note, 14 Nov 2026, on the unfinished game: no "tiles placed" lines (players remember, or open it and see).
      h("div", { class: "tx" }, h("h3", { text: shown.name }), ends),
      score ? h("p", { class: "ru-tscore", text: score }) : null,
      streakLine ? h("div", { class: "ru-tstreak" }, streakLine) : null,
      h("div", { class: "act" }, btn),
      this.friendsPlayed ? this.friendsPlayed() : null);
  };
  // Where a Classic today's puzzle left midway keeps its moves: Medium as it always did, other difficulties apart.
  /* "Keep going" under today's result: today's category the other way (Rush after Classic, Classic after Rush), then two
   * more categories: the topics you play most first, the same two all day. */
  App.prototype.keepGoing = function (played, deck) {
    const other = played === "rush" ? "classic" : "rush", day = E.utcDay(), groups = this.groups(), liked = this.homeTopics();
    // Round 26: a category made for where you are can't be everyone's puzzle (daily: false) but is the best to suggest.
    const pool = this.decks.filter((d) => (d.daily !== false || d.only) && d.id !== deck.id);
    const rank = (d) => { const g = groups.find((x) => x.decks.indexOf(d) >= 0), i = g ? liked.indexOf(g.name) : -1; return i < 0 ? 9 : i; };
    const r = E.rng(E.hash("keep:" + day)), picks = pool.map((d) => ({ d: d, k: rank(d) + r() })).sort((a, b) => a.k - b.k).map((x) => x.d);
    const two = [];
    picks.forEach((d) => { if (two.length < 2 && !two.some((x) => groups.find((g) => g.decks.indexOf(x) >= 0) === groups.find((g) => g.decks.indexOf(d) >= 0))) two.push(d); });
    const lvl = this.lvl || this.level();
    return h("section", { class: "ru-keepgo", "aria-label": tx("Keep going") }, h("h3", { text: tx("Keep going") }),
      h("button", { class: "ru-kgbig", type: "button", "data-act": "keep-" + other, "data-way": other,
        onclick: () => { this.st.set("way", other); if (other === "rush" && this.tot) this.tot({ deck: deck, level: lvl }); else this.start(deck, false, { level: lvl }); } },
        h("span", { class: "pic", "aria-hidden": "true" }, art(WAYS[other].art, 34)),
        h("span", { class: "tx" }, h("b", { text: wayName(other) }), h("small", { text: deck.name })), icon(PATH.next, 18, "currentColor", 2.6)),
      h("div", { class: "ru-kgrow" }, two.map((d) => h("button", { class: "ru-kgcat", type: "button", "data-deck": d.id, onclick: () => this.playSheet(d) },
        win(d.id, 40), h("b", { text: d.name })))));
  };
  // Days in a row count today's puzzles played on their own day.
  App.prototype.dailyDayDone = function (day) {
    const d = this.st.get("dailyDays", { n: 0, last: null });
    if (d.last === day) return;
    const gap = d.last ? Math.round((Date.parse(day + "T00:00:00Z") - Date.parse(d.last + "T00:00:00Z")) / 86400000) : 99;
    const n = gap === 1 ? d.n + 1 : 1;
    this.st.set("dailyDays", { n: n, last: day, best: Math.max(d.best || 0, d.n || 0, n) });
  };
  App.prototype.dailyMovesKey = function (day, deck, lvl) { return "dailyMoves:" + day + ":" + deck.id + (lvl && lvl !== "normal" ? ":" + lvl : ""); };
  // A Classic today's puzzle left midway: the difficulty it was being played at, or null.
  App.prototype.dailyGoing = function (day, deck) {
    const lvl = this.st.get("dailyLvl:" + day, "normal"), m = this.st.get(this.dailyMovesKey(day, deck, lvl), []);
    return Array.isArray(m) && m.length ? lvl : null;
  };
  // Play on today's puzzle: the same choice as any category, then the day's own tiles in that mode and difficulty.
  App.prototype.dailySheet = function (again) {
    const day = E.utcDay(), deck = this.dailyDeck(day);
    // His pick G (14 Nov 2026): once today's puzzle is done in one mode, its Play opens on the other (every other sheet keeps
    // the way last picked, Round 20).
    this.playSheet(deck, null, { daily: true, go: (way, lvl) => this.playDaily(way, lvl, again) }); // Rush first, always (Round 23)
  };
  App.prototype.playDaily = function (way, lvl, again) {
    const day = E.utcDay(), deck = this.dailyDeck(day), done = !!this.st.get("daily:" + day, null);
    if (way === "rush" && this.tot) this.tot({ deck: deck, level: lvl, seed: E.hash("rankup:" + day + ":" + deck.id + ":rush:" + lvl), daily: day, again: !!again || done });
    else if (way !== "classic" && this.playWay && WAYS[way]) this.playWay(way, deck, { level: lvl, seed: E.hash("rankup:" + day + ":" + deck.id + ":" + way + ":" + lvl), daily: day, again: !!again || done, rg: "w" });
    else this.start(deck, true, { level: lvl, again: !!again || done });
  };
  /* Round 29 (E1, his note on Population): a category of two kinds deals one kind per game. Today's game picks by the day
   * (the same for everyone; only from CLIMB_FROM, so a day already being played deals as it began); a replayed order (a
   * friend's challenge, a game picked up again) keeps its own tiles. */
  App.prototype.dealDeck = function (deck, day, o) {
    const X = root.Triviw && root.Triviw._;
    if (!deck || !X || !X.hasKinds || !X.hasKinds(deck) || !this.kindCards || (o && o.order) || (day && day < CLIMB_FROM)) return deck;
    const rand = day ? E.rng(E.hash("kind:" + day + ":" + deck.id)) : o && o.rand ? o.rand : Math.random;
    return Object.assign({}, deck, { cards: this.kindCards(deck, rand, day ? this.sharedRegion(day) : this.region()) });
  };
  // The first three tiles of a day's puzzle, dealt exactly as the game deals them.
  App.prototype.dailyPeek = function (day, deck) {
    if (!(deck && deck.cards && deck.cards.length)) return [];
    try {
      const sp = this.dailySpec(day);
      const g = E.createGame(this.dealDeck(deck, day, {}), { rand: E.rng(E.hash("rankup:" + day + ":" + deck.id)), length: sp.length, level: sp.level, region: this.sharedRegion(day), gap: this.sharedGap(day), starts: sp.starts, climbBy: sp.climbBy });
      const out = g.line.map((e) => e.card);
      if (g.hand) { out.push(g.hand); if (out.length < 3) { E.place(g, g.line.filter((e) => e.card.value < g.hand.value).length); if (g.hand) out.push(g.hand); } }
      return out.every(Boolean) ? out.slice(0, 3) : [];
    } catch (e) { return []; }
  };

  // The day's number on a little calendar page.
  function calendar(day) {
    return h("span", { class: "ru-cal", "aria-hidden": "true" }, h("i"), h("b", { text: String(+day.slice(8, 10)) }));
  }

  /* How each category talks: the question Higher asks, and how one tile compares with another
   * ("19 times taller than the Temple of Heaven", or "5 times the calories of a banana"). */
  const SAY = {
    olympics: { q: "Which won more medals?", than: "More medals than", the: "medals" }, transfers: { q: "Which cost more?", than: "Cost more than", the: "fee" },
    cricketruns: { q: "Who scored more runs?", than: "More runs than", the: "runs" }, nbapoints: { q: "Who scored more points?", than: "More points than", the: "points" },
    tennisprize: { q: "Who earned more?", than: "Earned more than", the: "prize money" }, f1points: { q: "Who has more podiums?", than: "More podiums than", the: "podiums" },
    boxoffice: { q: "Which made more?", than: "Earned more than", the: "box office" }, networth: { q: "Who is richer?", than: "Richer than", more: "richer" }, price: { q: "Which costs more?", than: "Pricier than", more: "pricier" },
    area: { q: "Which is larger?", than: "Larger than", more: "larger" }, depth: { q: "Which is deeper?", than: "Deeper than", more: "deeper" }, distance: { q: "Which is farther?", than: "Farther than", more: "farther" },
    elevation: { q: "Which is higher up?", than: "Higher than", more: "higher" }, height: { q: "Which is taller?", than: "Taller than", more: "taller" }, weight: { q: "Which is heavier?", than: "Heavier than", more: "heavier" },
    animalweight: { q: "Which is heavier?", than: "Heavier than", more: "heavier" }, horsepower: { q: "Which is more powerful?", than: "More powerful than", more: "more powerful" }, lifespan: { q: "Which lives longer?", than: "Lives longer than", more: "longer-lived" },
    melting: { q: "Which melts at a higher heat?", than: "Melts hotter than" }, pregnancy: { q: "Which carries its young longer?", than: "Carries longer than", more: "longer" }, rivers: { q: "Which is longer?", than: "Longer than", more: "longer" },
    space: { q: "Which is bigger?", than: "Bigger than", more: "bigger" }, speed: { q: "Which is faster?", than: "Faster than", more: "faster" }, temperature: { q: "Which is hotter?", than: "Hotter than" },
    books: { q: "Which is newer?", than: "Newer than" }, birthdays: { q: "Who is younger?", than: "Younger than" }, films: { q: "Which is newer?", than: "Newer than" }, songs: { q: "Which is newer?", than: "Newer than" }, inventions: { q: "Which is newer?", than: "Newer than" },
    landmarks: { q: "Which is newer?", than: "Newer than" }, videogames: { q: "Which is newer?", than: "Newer than" }, founded: { q: "Which is newer?", than: "Newer than" },
    albumsales: { q: "Which sold more?", than: "Sold more than", the: "sales" }, gamesales: { q: "Which sold more?", than: "Sold more than", the: "sales" }, followers: { q: "Who has more followers?", than: "More followers than", the: "followers" },
    streams: { q: "Which has more streams?", than: "More streams than", the: "streams" }, population: { q: "Which has more people?", than: "More people than", the: "people" }, stadiums: { q: "Which is bigger?", than: "Bigger than", more: "bigger" },
    caffeine: { q: "Which has more caffeine?", than: "More caffeine than", the: "caffeine" }, calories: { q: "Which has more calories?", than: "More calories than", the: "calories" }, duration: { q: "Which lasts longer?", than: "Lasts longer than", more: "longer" },
    preptime: { q: "Which takes longer?", than: "Takes longer than", more: "longer" }, sugar: { q: "Which has more sugar?", than: "More sugar than", the: "sugar" }, water: { q: "Which uses more water?", than: "Uses more water than", the: "water" },
    // Round 9, Stage 2: the fan packs and the new worldwide categories.
    worldcupgoals: { q: "Which scored more goals?", than: "More goals than", the: "goals" }, clubfollowers: { q: "Which has more followers?", than: "More followers than", the: "followers" },
    clubsfounded: { q: "Which is newer?", than: "Newer than" }, cricketgrounds: { q: "Which is bigger?", than: "Bigger than", more: "bigger" },
    iplruns: { q: "Who scored more runs?", than: "More runs than", the: "runs" }, iplauction: { q: "Who cost more?", than: "Cost more than", the: "price" },
    bollywoodstars: { q: "Who has more followers?", than: "More followers than", the: "followers" }, bollywoodviews: { q: "Which has more views?", than: "More views than", the: "views" },
    bollywoodyears: { q: "Which is newer?", than: "Newer than" }, indiabox: { q: "Which made more?", than: "Earned more than", the: "box office" },
    kpopviews: { q: "Which has more views?", than: "More views than", the: "views" }, kpopfollowers: { q: "Who has more followers?", than: "More followers than", the: "followers" },
    kpopdebut: { q: "Who debuted later?", than: "Debuted later than" }, // Round 28's new categories:
    bigmac: { q: "Where is it pricier?", than: "Pricier than", more: "pricier" }, chains: { q: "Which has more restaurants?", than: "More restaurants than", the: "restaurants" },
    spotifyfollowers: { q: "Who has more followers?", than: "More followers than", the: "followers" }, spotifylisteners: { q: "Who has more listeners?", than: "More listeners than", the: "listeners" },
    bandsformed: { q: "Which band is newer?", than: "Formed later than" }, starsborn: { q: "Who is younger?", than: "Younger than" }, oscarsfirst: { q: "Who won it later?", than: "Won it later than" }, mvviews: { q: "Which has more views?", than: "More views than", the: "views" },
    tours: { q: "Which tour made more?", than: "Earned more than", the: "gross" }, ytsubs: { q: "Which has more subscribers?", than: "More subscribers than", the: "subscribers" },
    pokemon: { q: "Which is stronger?", than: "Stronger than", more: "stronger" },
    // Round 26's categories for where you are; most ask what an older category asks (the same words, already translated).
    grounds: { q: "Which is bigger?", than: "Bigger than", more: "bigger" }, uclfinals: { q: "Which is newer?", than: "Newer than" },
    eurovision: { q: "Which is newer?", than: "Newer than" }, tvuk: { q: "Which is newer?", than: "Newer than" }, tvde: { q: "Which is newer?", than: "Newer than" },
    brandsde: { q: "Which is newer?", than: "Newer than" }, brandsin: { q: "Which is newer?", than: "Newer than" }, landmarksin: { q: "Which is newer?", than: "Newer than" },
    citiesin: { q: "Which has more people?", than: "More people than", the: "people" }, citiesde: { q: "Which has more people?", than: "More people than", the: "people" },
    citieses: { q: "Which has more people?", than: "More people than", the: "people" }, citiesfr: { q: "Which has more people?", than: "More people than", the: "people" },
    citiesit: { q: "Which has more people?", than: "More people than", the: "people" }, citiesnl: { q: "Which has more people?", than: "More people than", the: "people" },
    islands: { q: "Which is larger?", than: "Larger than", more: "larger" }, airports: { q: "Which is busier?", than: "Busier than", more: "busier" },
    pricein: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, carbike: { q: "Which costs more?", than: "Pricier than", more: "pricier" },
    pricesde: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, priceses: { q: "Which costs more?", than: "Pricier than", more: "pricier" },
    // Round 27's categories, said the way their older siblings are.
    citiesau: { q: "Which has more people?", than: "More people than", the: "people" }, citiesbr: { q: "Which has more people?", than: "More people than", the: "people" }, citiesca: { q: "Which has more people?", than: "More people than", the: "people" }, citiesid: { q: "Which has more people?", than: "More people than", the: "people" }, citiesjp: { q: "Which has more people?", than: "More people than", the: "people" }, citieskr: { q: "Which has more people?", than: "More people than", the: "people" }, citiesmx: { q: "Which has more people?", than: "More people than", the: "people" }, citiesus: { q: "Which has more people?", than: "More people than", the: "people" },
    pricesat: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesau: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesbe: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesbr: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesca: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesch: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesfr: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesid: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesit: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesjp: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, priceskr: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesmx: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, pricesnl: { q: "Which costs more?", than: "Pricier than", more: "pricier" },
    brandses: { q: "Which is newer?", than: "Newer than" }, brandsfr: { q: "Which is newer?", than: "Newer than" }, brandsgb: { q: "Which is newer?", than: "Newer than" }, brandsid: { q: "Which is newer?", than: "Newer than" }, brandsit: { q: "Which is newer?", than: "Newer than" }, brandsjp: { q: "Which is newer?", than: "Newer than" }, brandskr: { q: "Which is newer?", than: "Newer than" }, brandsnl: { q: "Which is newer?", than: "Newer than" }, brandsus: { q: "Which is newer?", than: "Newer than" }, tvus: { q: "Which is newer?", than: "Newer than" }, kdramas: { q: "Which is newer?", than: "Newer than" }, novelas: { q: "Which is newer?", than: "Newer than" }, telenovelas: { q: "Which is newer?", than: "Newer than" }, anime: { q: "Which is newer?", than: "Newer than" }, clubsbr: { q: "Which is newer?", than: "Newer than" }, isro: { q: "Which is newer?", than: "Newer than" },
    groundsau: { q: "Which is bigger?", than: "Bigger than", more: "bigger" }, groundslatam: { q: "Which is bigger?", than: "Bigger than", more: "bigger" }, islandsid: { q: "Which is larger?", than: "Larger than", more: "larger" }, statesin: { q: "Which is larger?", than: "Larger than", more: "larger" }, mountainseu: { q: "Which is higher up?", than: "Higher than", more: "higher" }, airportsin: { q: "Which is busier?", than: "Busier than", more: "busier" },
    pricesgb: { q: "Which costs more?", than: "Pricier than", more: "pricier" }, tallin: { q: "Which is taller?", than: "Taller than", more: "taller" },
    hillstations: { q: "Which is higher up?", than: "Higher than", more: "higher" }, trains: { q: "Which is farther?", than: "Farther than", more: "farther" },
    tvepisodes: { q: "Which has more episodes?", than: "More episodes than", the: "episodes" }, wickets: { q: "Who took more wickets?", than: "More wickets than", the: "wickets" },
    protein: { q: "Which has more protein?", than: "More protein than", the: "protein" },
    firstsale: { q: "Which is newer?", than: "Newer than" },
    intlgoals: { q: "Who scored more goals?", than: "More goals than", the: "goals" },
    whenhappened: { q: "Which happened later?", than: "Happened later than" },
    dogs: { q: "Which is heavier?", than: "Heavier than", more: "heavier" },
    filmdebut: { q: "Who debuted later?", than: "Debuted later than" },
    grammys: { q: "Who won more Grammys?", than: "More Grammys than", the: "Grammys" },
  };
  // By subject, people-first (his pick, 10 Nov 2026: subject tabs under Play, the full list below grouped the same way).
  const GROUP_ORDER = ["Sport", "Film and TV", "Music", "Games", "Celebrities", "World", "History", "Nature and science", "Food and drink", "Everyday things"]; // i18n-keys
  const MEDALS = [[15, "gold"], [10, "silver"], [5, "bronze"]];
  // Round 27 (his pick, 26 Nov 2026): medals for Rush too, right answers in 60 seconds, by difficulty.
  const RUSH_MEDALS = { easy: [[24, "gold"], [18, "silver"], [12, "bronze"]], normal: [[20, "gold"], [15, "silver"], [10, "bronze"]], hard: [[16, "gold"], [12, "silver"], [8, "bronze"]] , get climb() { return RUSH_MEDALS.normal; }};
  const medalName = (m) => (m === "gold" ? tx("gold medal") : m === "silver" ? tx("silver medal") : tx("bronze medal"));
  // "Tallest to shortest": a language's own words for the whole range when its file has them.
  function rangeOf(d) { return d.range || d.top + " to " + d.bottom.toLowerCase(); }

  function marks(list) {
    return h("div", { class: "ru-marks", role: "img", "aria-label": tx("{a} right, {b} wrong", { a: list.filter(Boolean).length, b: list.filter((x) => !x).length }) },
      list.map((ok) => h("span", { class: "ru-mark", "data-ok": String(ok) }, icon(ok ? TICK : CROSS, 14, "currentColor", 3.4))));
  }

  // ---- your numbers ---------------------------------------------------------

  // Counted as tiles are placed, so a game left midway still counts.
  App.prototype.count = function (res) {
    const s = this.st.get("stats", {}), g = this.g;
    s.tiles = (s.tiles || 0) + 1;
    if (res.correct) s.right = (s.right || 0) + 1;
    // A game counts once, at its first tile; a World Tour is one game, not eight.
    if (g.placements.length === 1 && !(this.mode === "tour" && this.tour.at > 0)) s.games = (s.games || 0) + 1;
    if (!s.since) s.since = E.utcDay();
    this.st.set("stats", s);
  };

  App.prototype.statsNow = function () {
    const s = this.st.get("stats", {}), dd = this.st.get("dailyDays", { n: 0, last: null });
    const lowest = MEDALS[MEDALS.length - 1][0];
    let medals = 0;
    Object.keys(E.LEVELS).forEach((l) => (this.allDecks || this.decks).forEach((d) => { if (this.deckBest(l, d.id) >= lowest) medals++; }));
    const dailies = this.st.keys("daily:").map((k) => this.st.get(k, null)).filter((r) => r && r.length);
    return {
      games: s.games || 0, tiles: s.tiles || 0, right: s.right || 0, since: s.since || null,
      days: this.daysInRow(), longest: this.streak ? this.streak().best : Math.max(dd.best || 0, dd.n || 0), medals: medals,
      learned: Object.keys(this.st.get("got", {})).length, dailies: dailies.length,
      perfect: dailies.filter((r) => r.score === r.length).length
    };
  };

  // You: what you have done, in numbers. Counting started with this page.
  /* You (round 3): the streak first; three numbers; your bests at a level; then the medal case, the daily puzzles and
   * the notebook. His note, 11 Nov 2026: "make sure that the medals section is short" and "There is a 'world tour' score
   * section. it should be removed as there are only 2 sections - rush and classic". So the bests are Classic and Rush,
   * and the case shows six categories at most, the best you've done first; See all opens every category on a page of
   * its own (a tap on one plays it in Classic). */
  const CASE_SHORT = 6;
  App.prototype.medalOf = function (lv, id) { const b = this.deckBest(lv, id), m = MEDALS.find(([n]) => b >= n); return { best: b, m: m ? m[1] : null }; };
  App.prototype.caseItem = function (lv, d) {
    const x = this.medalOf(lv, d.id);
    return h("button", { class: "ru-case-item", type: "button", "data-m": x.m || "none", "data-deck": d.id,
      "aria-label": d.name + ", " + (x.best ? tx("best {n} in a row", { n: x.best }) : tx("not played yet")) + (x.m ? ", " + medalName(x.m) : ""),
      onclick: () => { this.st.set("way", "classic"); this.playCategory(d); } },
      win(d.id, 44),
      h("span", { class: "nm", text: d.name }),
      x.m ? h("span", { class: "md", "aria-hidden": "true" }, icon(MEDAL_ICON, 15, "currentColor", 2.4), x.best ? h("i", { text: String(x.best) }) : null) : (x.best ? h("span", { class: "md plain", "aria-hidden": "true" }, h("i", { text: String(x.best) })) : null));
  };
  App.prototype.levelSwitch = function (lv, redraw) {
    return h("div", { class: "ru-minilevels", role: "radiogroup", "aria-label": tx("Difficulty for bests and medals") }, Object.keys(E.LEVELS).map((l) => h("button", {
      type: "button", role: "radio", "aria-checked": String(l === lv), "data-level": l, text: LEVEL_NAMES[l], onclick: () => { this.youLevel = l; redraw(); } })));
  };
  // Every category with its medal at a level: what's left to win, in plain sight.
  App.prototype.medals = function () {
    const lv = E.LEVELS[this.youLevel] ? this.youLevel : this.level(), items = [];
    this.groups().forEach((g) => g.decks.forEach((d) => items.push(this.caseItem(lv, d))));
    // Round 26: a category made for elsewhere that you've played (a friend's link) keeps its medal here too.
    (this.allDecks || []).forEach((d) => { if (this.decks.indexOf(d) < 0 && this.medalOf(lv, d.id).best > 0) items.push(this.caseItem(lv, d)); });
    this.page("medals", "you", [
      pageHead(tx("Medals at {level}", { level: LEVEL_NAMES[lv] }), () => this.you()),
      h("div", { class: "ru-yhead" }, this.levelSwitch(lv, () => this.medals())),
      h("section", { class: "ru-card ru-medalcase" }, h("div", { class: "ru-case" }, items),
        h("p", { class: "ru-small", text: tx("Bronze at {a} in a row, silver at {b}, gold at {c}", { a: MEDALS[2][0], b: MEDALS[1][0], c: MEDALS[0][0] }) }))]);
  };
  // The name to greet: one typed in a friend game, else the start of the email signed in with ("asha.k@" -> "Asha").
  App.prototype.hiName = function () {
    const n = (this.myName ? this.myName() : this.st.get("fname", "")) || "";
    if (n.trim()) return n.trim().split(/\s+/)[0].slice(0, 16);
    const sess = this.cloud && this.cloud.session ? this.cloud.session() : null, mail = sess && sess.email ? String(sess.email) : "";
    const m = /^([A-Za-z\u00C0-\u024F]{2,12})(?:[._\-+\d]|@)/.exec(mail);
    return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() : "";
  };
  App.prototype.medalBox = function (lv, won, played) {
    const rule = h("p", { class: "ru-small ru-mrule", id: "ru-mrule", hidden: true, text: tx("Bronze at {a} in a row, silver at {b}, gold at {c}", { a: MEDALS[2][0], b: MEDALS[1][0], c: MEDALS[0][0] }) });
    const q = h("button", { class: "ru-qbtn", type: "button", "data-act": "medal-rules", "aria-label": tx("How medals work"), "aria-expanded": "false", "aria-controls": "ru-mrule", text: "?",
      onclick: (e) => { rule.hidden = !rule.hidden; e.currentTarget.setAttribute("aria-expanded", String(!rule.hidden)); } });
    // One row of icons: the categories with a medal first, then the ones played, then a few to try.
    const seen = played.map((o) => o.d), rest = this.decks.filter((d) => seen.indexOf(d) < 0 && (d.daily !== false || d.only));
    const row = seen.concat(rest).slice(0, 5).map((d) => {
      const x = this.medalOf(lv, d.id);
      return h("button", { class: "ru-micon", type: "button", "data-m": x.m || (x.best ? "none" : "new"), "data-deck": d.id,
        "aria-label": d.name + ", " + (x.best ? tx("best {n} in a row", { n: x.best }) : tx("not played yet")) + (x.m ? ", " + medalName(x.m) : ""),
        onclick: () => { this.st.set("way", "classic"); this.playCategory(d); } }, win(d.id, 46));
    });
    return h("section", { class: "ru-card ru-medalcase ru-medalbox", "aria-label": tx("Medals at {level}", { level: LEVEL_NAMES[lv] }) },
      h("div", { class: "ru-mtop" }, ["gold", "silver", "bronze"].map((k) => h("div", { class: "ru-coin", "data-m": k, "data-none": String(!won[k]), role: "img", "aria-label": medalName(k) + ": " + won[k] }, h("b", { text: String(won[k]) }))), q),
      rule,
      h("div", { class: "ru-mrow" }, row),
      h("button", { class: "ru-btn ru-btn-friend ru-seeall", type: "button", "data-act": "medals", text: tx("See all categories"), onclick: () => this.medals() }));
  };
  App.prototype.you = function () {
    const s = this.statsNow(), lv = "climb"; // Round 29: no levels to switch between; older levels' bests are in Your bests
    const won = { gold: 0, silver: 0, bronze: 0 }, rank = { gold: 3, silver: 2, bronze: 1 };
    const played = (this.allDecks || this.decks).map((d) => ({ d: d, x: this.medalOf(lv, d.id) })).filter((o) => o.x.best > 0);
    played.forEach((o) => { if (o.x.m) won[o.x.m]++; });
    played.sort((a, b) => (rank[b.x.m] || 0) - (rank[a.x.m] || 0) || b.x.best - a.x.best);
    // A record is a number, or (Fastest Finger, Groups) an object whose s is the score.
    const bestOf = (prefix) => Math.max(0, ...this.st.keys(prefix + lv + ":").map((k) => { const v = this.st.get(k, 0); return (v && typeof v === "object" ? +v.s : +v) || 0; }));
    const stat = (n, words) => h("div", { class: "ru-ystat" }, h("b", { text: String(n) }), h("span", { text: words }));
    const best = (name, v, sub) => h("div", { class: "row" }, h("span", { class: "nm" }, h("b", { text: name }), sub ? h("small", { text: sub }) : null), h("b", { class: "v", text: v ? String(v) : "–" }));
    const pct = s.tiles ? I.pct(Math.round((100 * s.right) / s.tiles)) : "–";
    this.page("you", "you", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: this.hiName() ? tx("Hi {name}", { name: this.hiName() }) : tx("You@@tab") }), roundButton("settings", tx("Settings"), PATH.gear, () => this.settings("you"))),
      this.folio ? this.folio() : null,
      h("div", { class: "ru-ycol" },
      this.streakCard ? this.streakCard() : null,
        h("div", { class: "ru-ystats" }, stat(s.games, tnw(s.games, "game played", "games played")), stat(s.tiles, tnw(s.tiles, "tile placed", "tiles placed")), stat(pct, tx("placed right"))),
        h("div", { class: "ru-yhead" }, h("h2", { text: tx("Bests and medals") })),
        // Round 29 (D1): the three ways, Rush with each clock; each category's own best is in Your bests below.
        h("section", { class: "ru-card ru-bests", "aria-label": tx("Your bests") },
          best(tx("Rush") + " \u00b7 \u221E s", bestOf("surv:best:"), tx("right")), best(tx("Rush") + " \u00b7 " + tx("{n} s", { n: 60 }), bestOf("rush2:best:"), tx("in 60 seconds")),
          best(tx("Quiz"), bestOf("real:best:"), tx("of 10")), best(wayName("classic"), Math.max(this.bestFor(lv), bestOf("best:")), tx("in a row"))),
        this.bestsStrip(),),
      h("div", { class: "ru-ycol" },
        this.medalBox(lv, won, played),
        this.badgeBox ? this.badgeBox() : null),
      // His note, 11 Nov 2026: "0 daily puzzles played, 0 perfect" read as a sentence that meant nothing; "3 tiles learned, 3 to
      // practise" went. Past puzzles is a plain row: its name, how many you've played, an arrow.
      // Past puzzles moved to the home, beside today's puzzle (Round 28).
      // Signing in is optional: it comes after the player's own progress, not before it.
      this.accountCard ? this.accountCard() : null
    ]);
  };

  // ---- settings -----------------------------------------------------------------

  // Where an install button comes from: the browser offers it once, early.
  let installEvent = null;
  if (root.addEventListener) root.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; });
  if (root.addEventListener) root.addEventListener("appinstalled", () => { installEvent = null; try { localStorage.setItem("rankup:rankup:installNudge", JSON.stringify("done")); } catch (e) { /* no storage */ } });

  App.prototype.setTheme = function (dark) {
    this.el.dataset.theme = dark ? "dark" : "light";
    this.st.set("theme", dark ? "dark" : "light");
    this.skin(this.el.dataset.mode || this.way());
    if (this.track && this.g) this.colourAll(); // a game underneath: its tiles take the new colours
  };
  App.prototype.setVibrate = function (on) { vibrateOn = on; this.st.set("vibrate", on); if (on) buzz(14); };
  // Their own email app opens with a message started. Nothing is sent from here.
  App.prototype.sendFeedback = function () {
    const a = h("a", { href: "mailto:" + this.o.reportEmail + "?subject=" + encodeURIComponent(this.o.title + " feedback") + "&body=" + encodeURIComponent("\n\n" + this.o.title + " " + VERSION), style: "display:none" });
    this.el.append(a); a.click(); a.remove();
  };
  App.prototype.setMotion = function (less) {
    this.reduce = less;
    this.el.dataset.motion = less ? "reduce" : "full";
    this.st.set("motion", less ? "less" : "full");
  };

  App.prototype.setColourBlind = function (on) { this.el.dataset.cb = on ? "on" : "off"; this.st.set("cb", on); };
  App.prototype.settings = function (from) {
    const back = from === "you" ? () => this.you() : () => this.home();
    const redraw = (act) => { this.settings(from); const b = this.el.querySelector('[data-act="' + act + '"]'); if (b) b.focus({ preventScroll: true }); };
    const sw = (act, words, sub, on, flip) => h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": act, onclick: flip },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), h("span", { class: "knob", "aria-hidden": "true" }));
    const row = (act, words, sub, fn) => h("button", { class: "ru-row", type: "button", "data-act": act, onclick: fn },
      h("span", { class: "tx" }, h("b", { text: words }), sub ? h("small", { text: sub }) : null), icon(PATH.next, 18, "currentColor", 2.4));
    const dark = this.el.dataset.theme === "dark", less = !!this.reduce, facts = this.st.get("facts", true) !== false;
    this.page("settings", null, [
      pageHead(tx("Settings"), back),
      this.o.install ? this.installCard(from) : null,
      label(tx("Game")),
      h("div", { class: "ru-card ru-setcard" }, this.soundControl(() => redraw("sound"))),
      h("div", { class: "ru-card ru-rows" },
        canVibrate() ? sw("vibrate", tx("Vibration"), null, vibrateOn, () => { this.setVibrate(!vibrateOn); redraw("vibrate"); }) : null,
        sw("facts", tx("Show the fact after each tile"), null, facts, () => { this.st.set("facts", !facts); redraw("facts"); }),
        sw("theme", tx("Dark theme"), null, dark, () => { this.setTheme(!dark); redraw("theme"); }),
        sw("motion", tx("Less motion"), tx("Tiles jump into place instead of gliding"), less, () => { this.setMotion(!less); redraw("motion"); }),
        // Round 26 (8% of men, 5–11% of boys in Indian studies): blue and orange for right and wrong; the ticks and crosses
        // were always there. Off until someone picks it, like Dark theme.
        sw("pics", tx("Pictures on cards"), null, this.picsOn(), () => { this.st.set("pics", !this.picsOn()); redraw("pics"); }),
        sw("cb", tx("Colour-blind mode"), tx("Blue and orange instead of green and red"), this.el.dataset.cb === "on", () => { this.setColourBlind(this.el.dataset.cb !== "on"); redraw("cb"); }),
        // Round 21: the same choice as the cookie card in the UK and Europe, for everyone.
        this.counting ? sw("cookies", tx("Cookies"), null, this.counting(), () => { const on = this.counting(); this.setCookies(!on); redraw("cookies"); }) : null),
      h("div", { class: "ru-card ru-rows" }, this.langSheet ? this.langRow() : null, this.regionRow()),
      label(tx("Help")),
      h("div", { class: "ru-card ru-rows" },
        row("rules", tx("How to play"), null, () => this.showHints(true)),
        row("about", tx("About and sources"), tx("Where the numbers come from"), () => this.about()),
        row("credits", tx("Picture credits"), null, () => this.picCredits(() => this.settings(from))),
        this.o.reportEmail ? row("feedback", tx("Send feedback"), null, () => this.sendFeedback()) : null,
        h("a", { class: "ru-row", href: (this.o.home || root.SKALA_HOME || "https://playskala.vercel.app/").replace(/\/?$/, "/") + "privacy.html", target: "_blank", rel: "noopener", "data-act": "privacy" }, h("span", { class: "tx" }, h("b", { text: tx("Privacy policy") })), icon(PATH.next, 18, "currentColor", 2.4))),
      this.accountRows ? this.accountRows(from) : null,
      label(tx("Your progress")),
      h("div", { class: "ru-card ru-rows" },
        row("reset", tx("Reset progress"), tx("Deletes your scores, medals, stats and notebook on this device"), () => this.confirmReset())),
      h("p", { class: "ru-small ru-version", text: this.o.title + " " + VERSION })
    ]);
  };

  /* How this browser can put the game on a home screen: "prompt" (Chrome, Edge, Android: one tap), "ios" (Safari's Share,
   * then Add to Home Screen), "menu" (the browser's own menu), "inapp" (LinkedIn's, Facebook's or Instagram's own browser,
   * which can't: open it in a real browser first), "no" (installed already, the iPhone app, or a browser that can't). */
  App.prototype.installHow = function () {
    const ua = navigator.userAgent || "";
    const standalone = (root.matchMedia && root.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (!this.o.install || standalone || (root.TriviwNative && root.TriviwNative.on) || !root.isSecureContext || !("serviceWorker" in navigator)) return "no";
    if (/LinkedInApp|FBAN|FBAV|Instagram|Line\/|MicroMessenger|Snapchat/i.test(ua)) return "inapp";
    if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
    if (installEvent) return "prompt";
    if (/Firefox/.test(ua) && !/Android/.test(ua)) return "no";
    return "menu";
  };
  /* His note, 10 Nov 2026: "once anyone opens the website for the first time, ask them if they want to download. Keep the
   * dialogue box consistent with the branding ... if they say they don't want to download, just tell them that they can do it
   * later via settings". Asked once, on the first calm home screen: never before a first game (a shared link goes straight
   * into it), never in a browser that can't install. */
  App.prototype.askDownloadNow = function () {
    if (this.st.get("dlAsked", null) || this.st.get("installNudge", "") === "done") return false;
    const how = this.installHow();
    if (how === "no" || how === "inapp") return false;
    const seen = this.st.get("seen", null), d = new Date();
    const today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    return (this.st.get("stats", {}).games || 0) >= 1 || (!!seen && seen !== today); // a first game played, or a later day's visit
  };
  App.prototype.downloadAsk = function () {
    const how = this.installHow();
    this.st.set("dlAsked", "shown");
    let close;
    const settle = () => { if (this.st.get("dlAsked", null) === "shown") { this.st.set("dlAsked", "later"); this.toast(tx("You can download it any time in Settings")); } };
    const later = () => close();
    const steps = (words) => h("div", { class: "ru-dlsteps" },
      h("span", { class: "ic", "aria-hidden": "true" }, icon(PATH.share, 22, "currentColor", 2.4)), h("p", { text: words }),
      h("button", { class: "ru-btn", type: "button", "data-act": "dl-ok", text: tx("Got it"), onclick: () => { this.st.set("dlAsked", "steps"); close(); } }));
    const body = h("div", { class: "ru-dlbody" });
    const go = async () => {
      if (how === "prompt" && installEvent) {
        const ev = installEvent; installEvent = null;
        try { ev.prompt(); const r = await ev.userChoice; if (r && r.outcome === "accepted") { this.st.set("dlAsked", "done"); this.st.set("installNudge", "done"); close(); return; } } catch (e) { /* closed */ }
        close();
      } else refill(body, steps(how === "ios" ? tx("In Safari, tap Share, then Add to Home Screen") : tx("In your browser's menu, choose Install")));
    };
    refill(body,
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "dl-yes", text: tx("Download"), onclick: go }),
      h("button", { class: "ru-link ru-sheetalt", type: "button", "data-act": "dl-no", text: tx("Not now"), onclick: later }));
    const panel = h("section", { class: "ru-sheet ru-dlask", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-dl-title" },
      h("div", { class: "grab", "aria-hidden": "true" }),
      h("span", { class: "ru-dlicon", "aria-hidden": "true" }, bars()),
      h("h2", { id: "ru-dl-title", text: tx("Get the {title} app", { title: this.o.title }) }),
      h("p", { class: "ru-fp-sub", text: tx("Play in one tap, even offline") }),
      body);
    close = this.overlay(panel, settle, false);
  };
  // A short line at the bottom of the screen that goes by itself.
  App.prototype.toast = function (text, ms) {
    const old = this.el.querySelector(".ru-toast"); if (old) old.remove();
    const t = h("div", { class: "ru-toast", role: "status", text: text }), stay = ms || 3200;
    this.el.append(t);
    setTimeout(() => t.classList.add("out"), stay);
    setTimeout(() => t.remove(), stay + 400);
  };

  // Settings: downloading the app, first on the page (his note: "Put the option to download in settings").
  App.prototype.installCard = function (from) {
    const how = this.installHow();
    if (how === "no") return null;
    const info = (words, sub) => h("div", { class: "ru-row ru-dlrow" }, h("span", { class: "ru-dlmark", "aria-hidden": "true" }, bars()), h("span", { class: "tx" }, h("b", { text: words }), h("small", { text: sub })));
    let body;
    if (how === "prompt") {
      body = h("button", { class: "ru-row ru-dlrow", type: "button", "data-act": "install",
        onclick: async () => { const ev = installEvent; installEvent = null; try { ev.prompt(); const r = await ev.userChoice; if (r && r.outcome === "accepted") this.st.set("installNudge", "done"); } catch (e) { /* closed */ } this.settings(from); } },
        h("span", { class: "ru-dlmark", "aria-hidden": "true" }, bars()),
        h("span", { class: "tx" }, h("b", { text: tx("Download the app") }), h("small", { text: tx("Play in one tap, even offline") })),
        h("span", { class: "ru-btn ru-btn-primary ru-dlgo", text: tx("Download") }));
    } else if (how === "ios") body = info(tx("Download the app"), tx("In Safari, tap Share, then Add to Home Screen"));
    else if (how === "inapp") body = info(tx("Download the app"), tx("Open this page in your browser to download the app"));
    else body = info(tx("Download the app"), tx("In your browser's menu, choose Install"));
    return [label(tx("App")), h("div", { class: "ru-card ru-rows ru-dlcard" }, body)];
  };

  App.prototype.about = function () {
    const tiles = this.decks.reduce((n, d) => n + (d.count || d.cards.length), 0);
    const ok = h("button", { class: "ru-btn", type: "button", text: tx("Close"), "data-act": "close" });
    const card = h("section", { class: "ru-stopcard ru-about", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-about-title" },
      h("h3", { id: "ru-about-title", text: tx("About {title}", { title: this.o.title }) }),
      h("p", { text: tx("A trivia game where you put things in order") }),
      h("p", { text: tx("{cats}, {n} tiles", { cats: plural(this.decks.length, "category", "categories"), n: I.num(tiles) }) }),
      h("p", { text: tx("Every number comes from a public source, mostly Wikipedia") }),
      this.o.reportEmail ? h("p", { text: tx("Spotted a mistake? Open the tile and report it") }) : null,
      (this.privacyText ? this.privacyText() : [tx("Your scores stay on this device")]).map((t) => h("p", { text: t })),
      ok);
    const close = this.overlay(card, null, false);
    ok.addEventListener("click", () => close());
  };

  // What a reset keeps: the player's settings.
  const KEEP = ["theme", "sound", "volume", "vibrate", "facts", "lang", "motion", "level"];
  App.prototype.confirmReset = function () {
    const yes = h("button", { class: "ru-btn ru-btn-danger", type: "button", "data-act": "reset-yes", text: tx("Delete my progress") });
    const no = h("button", { class: "ru-btn", type: "button", "data-act": "reset-no", text: tx("Cancel") });
    const card = h("section", { class: "ru-stopcard", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "ru-reset-title", "aria-describedby": "ru-reset-text" },
      h("h3", { id: "ru-reset-title", text: tx("Delete all your progress?") }),
      h("p", { id: "ru-reset-text", text: tx("Your scores, medals and stats will be deleted, and you can't undo it") }),
      h("div", { class: "ru-actions" }, yes, no));
    const close = this.overlay(card, null, false);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", () => {
      this.st.keys("").forEach((k) => { if (KEEP.indexOf(k) < 0) this.st.del(k); });
      close();
      this.home();
      this.say(tx("Your progress was deleted"));
    });
    no.focus({ preventScroll: true });
  };

  // ---- past daily puzzles: every day's puzzle comes from its date ------------------

  // One past day's row: its number, category and date, then its result, or Play (Continue once begun).
  App.prototype.archiveRow = function (day) {
    const today = E.utcDay(), deck = this.dailyDeck(day), no = E.dayNumber(day, this.o.epoch);
    const r = this.st.get("daily:" + day, null), moves = this.st.get(this.dailyMovesKey(day, deck, "normal"), []);
    const going = !r && Array.isArray(moves) && moves.length > 0;
    const when = day === today ? tx("Today") : I.date(new Date(day + "T12:00:00Z"), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    const name = ((r && this.deckById(r.deck)) || deck).name;
    const inner = [h("span", { class: "no", text: tx("No. {n}", { n: no }) }), h("span", { class: "tx" }, h("b", { text: name }), h("small", { text: when }))];
    return r
      ? h("div", { class: "ru-arow done", "data-day": day }, inner, h("span", { class: "res" }, h("b", { text: r.mode === "rush" ? tx("{n} right", { n: r.score }) : tx("{a} of {b}", { a: r.score, b: r.length }) }), marks(r.marks || [])))
      : h("button", { class: "ru-arow", type: "button", "data-day": day, onclick: () => this.start(deck, true, { day: day }) }, inner, h("span", { class: "go", text: going ? tx("Continue") : tx("Play") }));
  };
  // The days before today, newest first (at most n).
  App.prototype.pastDays = function (n) {
    const first = Date.parse(this.o.epoch + "T00:00:00Z"), out = [];
    for (let t = Date.parse(E.utcDay() + "T00:00:00Z") - 86400000; t >= first && out.length < (n || Infinity); t -= 86400000) out.push(new Date(t).toISOString().slice(0, 10));
    return out;
  };

  App.prototype.archive = function (from) {
    const rows = this.pastDays().map((day) => this.archiveRow(day));
    this.page("archive", from === "notes" ? "learned" : null, [
      pageHead(tx("Past puzzles"), from === "you" ? () => this.you() : from === "notes" ? () => this.notebook("games") : () => this.home()),
      h("div", { class: "ru-card ru-rows" }, rows)
    ]);
  };

  // ---- carry on: a game left midway picks up where it was ----------------------------

  /* One unfinished game is kept: a normal game or your own World Tour. It is the
   * tiles dealt, in order, and where each was put, so playing it back gives the
   * same game. It is saved from the first tile, and goes when the game ends. */
  App.prototype.saveCarry = function () {
    const g = this.g, tour = this.mode === "tour" ? this.tour : null;
    if (!g || g.over || this.room || !(this.mode === "classic" || (tour && !tour.given))) return;
    if (!tour && !this.moves.length) return;
    const c = { v: 1, mode: this.mode, deck: this.deck.id, level: this.lvl, order: g.dealt.slice(), moves: this.moves.slice(), lives: g.lives, score: g.score, best: this.bestAtStart };
    if (tour) {
      Object.assign(c, {
        stops: tour.stops.map((d) => d.id), at: tour.at, right: tour.right, startLives: this.stopLives, startedBest: tour.startedBest, marks: tour.marks.slice(),
        misses: tour.misses.map((m) => ({ d: m.deck.id, c: m.card.id, lo: m.lower ? m.lower.id : null, up: m.upper ? m.upper.id : null, p: m.places, low: m.low })),
        played: tour.played.map((p) => ({ d: p.deck.id, o: p.order }))
      });
    }
    this.st.set("carry", c);
  };

  App.prototype.readCarry = function () {
    const c = this.st.get("carry", null);
    if (!c || c.v !== 1 || !E.LEVELS[c.level] || !Array.isArray(c.order) || !Array.isArray(c.moves)) return null;
    const find = (id) => this.deckById(id);
    if (c.mode === "classic") { const deck = find(c.deck); return deck ? Object.assign({}, c, { deckObj: deck }) : null; }
    if (c.mode === "tour" && Array.isArray(c.stops) && c.stops.length && c.at < c.stops.length) {
      const stops = c.stops.map(find);
      return stops.every(Boolean) ? Object.assign({}, c, { stopDecks: stops }) : null;
    }
    return null;
  };

  App.prototype.carryCard = function () {
    const c = this.readCarry();
    if (!c) return null;
    const tour = c.mode === "tour";
    const words = tour ? tx("World Tour, stop {a} of {b}", { a: c.at + 1, b: c.stops.length }) : c.deckObj.name;
    // His note, 14 Nov 2026: no "1 tile placed, 1 heart left" here ("players will either remember or can just open and know").
    return h("section", { class: "ru-carry", "aria-label": tx("Your unfinished game") },
      c.deckObj ? this.thumb(c.deckObj, 48) : null,
      h("div", { class: "tx" }, h("b", { text: words }), c.mode && WAYS[c.mode] ? h("small", { text: WAYS[c.mode].name }) : null),
      h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "carry", text: tx("Continue"), onclick: () => this.resume() }));
  };

  App.prototype.resume = function () {
    const c = this.readCarry();
    if (!c) { this.st.del("carry"); this.home(); return; }
    if (c.mode === "classic") { this.start(c.deckObj, false, { level: c.level, order: c.order, replay: c.moves, best: c.best }); return; }
    const find = (id) => this.deckById(id);
    const card = (d, id) => (id && d ? d.cards.find((x) => x.id === id) : null) || null;
    this.tour = {
      level: c.level, stops: c.stopDecks, at: c.at, right: c.right || 0, lives: c.startLives || E.LIVES, given: null, startedBest: c.startedBest || 0,
      marks: Array.isArray(c.marks) ? c.marks : [],
      misses: (c.misses || []).map((m) => { const d = find(m.d), k = card(d, m.c); return k ? { deck: d, card: k, lower: card(d, m.lo), upper: card(d, m.up), places: m.p, low: m.low } : null; }).filter(Boolean),
      played: (c.played || []).map((p) => ({ deck: find(p.d), order: p.o })).filter((p) => p.deck)
    };
    if (c.moves.length) this.start(c.stopDecks[c.at], false, { mode: "tour", level: c.level, length: TOUR_TILES, lives: this.tour.lives, order: c.order, replay: c.moves });
    else this.nextStop(false, c.order);
  };

  // One, two or three rising bars: how hard a level is, at a glance.
  function levelBars(level) {
    const n = Object.keys(E.LEVELS).indexOf(level) + 1;
    return h("span", { class: "ru-bars", "aria-hidden": "true" }, [1, 2, 3].map((i) => h("span", { "data-on": String(i <= n) })));
  }

  // ---- the game screen -------------------------------------------------------

  /* A game. `daily` is today's puzzle; `opts.mode` is "classic" (the default),
   * "tour" (a stop on a World Tour), "challenge" (a friend's tiles) or "practice"
   * (tiles from the notebook). Only classic games give medals. */
  App.prototype.start = function (deck, daily, opts) {
    // A category whose tiles are already here (today's, which come first) starts at once; any other waits for its tiles.
    if (this.needCards(deck)) { this.whenCards(() => this.start(deck, daily, opts), deck); return; }
    const o = opts || {};
    this.clearLayers();
    this.stopLoop();
    // A past day's puzzle is played exactly as it was on the day.
    const today = E.utcDay(), day = daily && o.day ? o.day : today;
    this.deck = deck;
    this.mode = daily ? "daily" : o.mode || "classic";
    // Today's result is the first game finished in today's category (13 Nov 2026): once there is one, another is a replay.
    this.daily = daily ? { day: day, no: E.dayNumber(day, this.o.epoch), past: day !== today, again: !!o.again || (day === today && !!this.st.get("daily:" + day, null)) } : null;
    const spec = daily ? this.dailySpec(day) : null;
    this.lvl = daily ? (spec.level === "climb" ? "climb" : E.LEVELS[o.level] && day === today ? o.level : "normal") : this.mode === "practice" ? "hard" : o.level || this.level();
    if (daily && !this.daily.again) this.st.set("dailyLvl:" + day, this.lvl);
    if (this.mode === "classic") {
      this.st.set("last", { deck: deck.id, level: this.lvl });
      this.st.set("recent", [deck.id].concat(this.st.get("recent", []).filter((id) => id !== deck.id)).slice(0, 8));
    }
    // Exit goes back to the page the game was opened from.
    if (this.el.dataset.paged !== undefined) this.from = this.el.dataset.state;
    const fresh = (this.mode === "classic" || this.mode === "tour") && !o.room;
    const resumed = !!(o.replay || o.resumed);
    if (fresh && !resumed) this.bumpPlays(deck.id);
    if (this.note && !resumed && !o.quiet) this.note("play", this.daily && this.daily.again ? "replay" : this.mode, deck.id);
    this.moves = [];
    this.stopLives = o.lives || 0;
    this.g = E.createGame(this.dealDeck(deck, daily ? day : null, o), daily
      ? { rand: E.rng(E.hash("rankup:" + day + ":" + deck.id + (this.lvl === "normal" || this.lvl === "climb" ? "" : ":" + this.lvl))), length: spec.length, level: this.lvl, region: this.sharedRegion(day), gap: this.sharedGap(day), starts: spec.starts, climbBy: spec.climbBy }
      : {
        rand: o.rand || Math.random, level: this.lvl, length: o.length, lives: o.lives, order: o.order, region: o.room || o.rand ? "all" : this.region(), // a seed means a shared game (a room, its World Tour stops)
        starts: this.lvl === "climb" && !o.order ? 2 : 1, // Card Table opens on two tiles (a friend's challenge replays its own order)
        avoid: o.avoid || (fresh ? this.st.get("seen:" + deck.id + ":" + this.lvl, []) : []),
        due: fresh ? this.dueFor(deck.id).concat(this.albumUnmet(deck)) : []
      });
    this.misses = [];
    this.bestAtStart = this.mode !== "classic" ? 0 : o.best !== undefined ? o.best : this.deckBest(this.lvl, deck.id);
    this.challenge = o.challenge || null;
    this.earned = 0;
    // A daily left midway picks up where it was: same seed, same moves, so it
    // can't be restarted knowing the answers.
    if (daily) {
      const moves = this.daily.again ? [] : this.st.get(this.dailyMovesKey(day, deck, this.lvl), []);
      if (Array.isArray(moves)) moves.forEach((j) => { if (!this.g.over && Number.isInteger(j) && j >= 0 && j <= this.g.line.length) this.applyMove(j, true); });
    }
    // A game carried on: the same tiles, put in the same places.
    if (o.replay) o.replay.forEach((j) => { if (!this.g.over && Number.isInteger(j) && j >= 0 && j <= this.g.line.length) this.applyMove(j, true); });
    this.rememberSeen();
    this.phase = "idle";
    this.focus = null;
    delete this.el.dataset.focus;
    this.items = new Map();
    this.gaps = [];
    this.badge = null;
    this.holdEl = null;
    this.hold = null;
    this.relayout = false;
    this.wind = 1;
    this.windT = 1;
    this.trackH = 0;
    this.drawnFor = "";
    this.buildGame();
    this.layoutBoard(false);
    this.board.scrollTop = this.board.scrollHeight;
    this.renderHand(!this.reduce);
    this.el.dataset.state = "ready";
    if (this.g.over) { if (this.mode === "tour") this.finishStop(); else this.end(); }
  };

  /* Remembers which tiles of this category and level came up lately (the most
   * recent 60% of what the level deals), so the next game deals others first. The daily puzzle is the same
   * for everyone, so it neither reads nor adds to this. */
  /* Round 29 (A7, fewer repeats): one memory per category for every way (Rank, Rush, Quiz all climb, so they share the
   * "climb" key): what came up lately is dealt last, in any way. A shared game (today's, a room, a friend's link) neither
   * reads nor adds. */
  App.prototype.seenAdd = function (deckId, ids, poolSize) {
    if (!deckId || !ids || !ids.length) return;
    const key = "seen:" + deckId + ":climb", now = new Set(ids), old = this.st.get(key, []).filter((id) => !now.has(id));
    this.st.set(key, old.concat(Array.from(now)).slice(-Math.max(12, Math.ceil((poolSize || 40) * 0.6))));
  };
  // A pool without what came up lately, when enough is left to play well (else the whole pool).
  App.prototype.freshOf = function (deckId, pool) {
    const recent = new Set(this.st.get("seen:" + deckId + ":climb", []));
    if (!recent.size) return pool;
    const left = pool.filter((c) => !recent.has(c.id));
    return left.length >= Math.max(12, Math.ceil(pool.length * 0.5)) ? left : pool;
  };
  App.prototype.rememberSeen = function () {
    if (this.daily || !this.g || this.mode === "challenge" || this.mode === "practice" || this.mode === "room") return;
    const key = "seen:" + this.deck.id + ":" + this.lvl, used = this.g.used;
    const old = this.st.get(key, []).filter((id) => !used.has(id));
    const keep = Math.ceil(this.g.sorted.length * 0.6);
    this.st.set(key, old.concat(Array.from(used)).slice(-keep));
  };

  // A move, in the rules and in what is saved. Bests save as they happen, so
  // leaving a game mid-streak keeps what you earned.
  App.prototype.applyMove = function (j, quiet) {
    const g = this.g, lower = g.line[j - 1], upper = g.line[j];
    const res = E.place(g, j);
    this.moves.push(j);
    if (!res.correct) {
      this.misses.push({ card: res.card, deck: this.deck, lower: lower && lower.card, upper: upper && upper.card, places: Math.abs(res.finalIndex - j), low: res.finalIndex > j });
    }
    if (quiet) return res;
    this.coachOff();
    if (this.coachDue("classic")) this.coachSeen("classic");
    // (A wrong tile's heart needs no line: the hearts above show it. 13 Nov 2026.)
    this.noteMove(res);
    this.count(res);
    if (this.mode === "daily" && !this.daily.again) {
      const key = this.dailyMovesKey(this.daily.day, this.deck, this.lvl), moves = this.st.get(key, []);
      this.st.set(key, (Array.isArray(moves) ? moves : []).concat([j]));
    } else if (this.mode === "classic") {
      const deck = this.deck.id, lvl = this.lvl;
      if (g.bestStreak > this.deckBest(lvl, deck)) this.st.set("best:" + lvl + ":" + deck, g.bestStreak);
      if (g.bestStreak > this.bestFor(lvl)) this.st.set("best:" + lvl, g.bestStreak);
    } else if (this.mode === "tour" && !this.tour.given && !this.room) {
      const right = this.tour.right + g.score;
      if (right > this.tourBest(this.tour.level)) this.st.set("tour:best:" + this.tour.level, right);
    }
    this.saveCarry();
    return res;
  };

  // ---- the notebook: what you missed, and what you now know ---------------------

  // How many games of a category you have started; a missed tile waits for two more.
  App.prototype.bumpPlays = function (id) { this.st.set("plays:" + id, this.st.get("plays:" + id, 0) + 1); };
  /* Round 27 (B17, Duolingo's spaced practice): a missed tile comes back two games later, or a day later, then 3 days after
   * you get it right once and 7 days after that, and leaves To practise once you've got it right twice. */
  const DAY = 86400000;
  App.prototype.dueFor = function (id) {
    const notes = this.st.get("notes", {}), plays = this.st.get("plays:" + id, 0), now = Date.now();
    return Object.keys(notes).filter((k) => notes[k].d === id && !notes[k].ok && (plays >= notes[k].at + 2 || (notes[k].due && now >= notes[k].due)));
  };
  App.prototype.noteRight = function (id) {
    const notes = this.st.get("notes", {}), n = notes[id];
    if (!n || n.ok) return;
    n.r = (n.r || 0) + 1;
    if (n.r >= 2) n.ok = true; else { n.due = Date.now() + (n.r === 1 ? 3 : 7) * DAY; n.at = this.st.get("plays:" + n.d, 0) + 99; }
    this.st.set("notes", notes);
  };
  App.prototype.noteMiss = function (id, deckId) {
    const notes = this.st.get("notes", {}), old = notes[id];
    notes[id] = { d: deckId, m: (old ? old.m : 0) + 1, at: this.st.get("plays:" + deckId, 0), ok: false, r: 0, due: Date.now() + DAY };
    this.st.set("notes", notes);
  };
  App.prototype.noteMove = function (res) {
    const id = res.card.id, notes = this.st.get("notes", {}), old = notes[id];
    if (res.correct) {
      const got = this.st.get("got", {});
      if (!got[id]) { got[id] = 1; this.st.set("got", got); }
      if (old && !old.ok) this.noteRight(id);
      return;
    }
    this.noteMiss(id, this.deck.id);
  };
  App.prototype.notesWaiting = function () {
    const notes = this.st.get("notes", {});
    return Object.keys(notes).filter((k) => !notes[k].ok && !!this.deckById(notes[k].d));
  };

  /* Things you learned: the tiles you missed, by category, each with its number
   * and its fact; and the ones you have since got right. */
  /* History (his pick A, 11 Nov 2026: "I like A - two tabs best. But add to it the strip of this week stats. Change the
   * name of Learned Tab to History", and "Your week"). This week's numbers on top with a picture to share; then Games,
   * every game by day, newest first (a tap shows its tiles), and To practise, the tiles you missed. */
  const HIST_MAX = 120;
  // Which ways you've played in each category (his pick D, 14 Nov 2026): { height: { classic: 1, rush: 1 } }. The first
  // time, filled in from History, so a player from before doesn't see "New" on a mode they've already played.
  App.prototype.tried = function (id) {
    let t = this.st.get("tried", null);
    if (!t || typeof t !== "object") {
      t = {};
      this.history().forEach((x) => { const w = x.m === "rush" ? "rush" : x.m === "classic" || x.m === "daily" ? "classic" : null; if (w && x.d && x.d !== "all") (t[x.d] = t[x.d] || {})[w] = 1; });
      this.st.set("tried", t);
    }
    return id ? t[id] || {} : t;
  };
  App.prototype.markTried = function (id, way) {
    if (!id || id === "all" || !WAYS[way]) return;
    const t = this.tried();
    if ((t[id] || {})[way]) return;
    (t[id] = t[id] || {})[way] = 1;
    this.st.set("tried", t);
  };
  /* His pick A (14 Nov 2026), "make sure that you improve the design": under Play again at the end of every game in a
   * category, the same category in the other mode, one tap away, in that mode's own colours. */
  App.prototype.otherMode = function (played, deck, lvl) {
    if (!deck || deck.id === "all") return null;
    // Round 27: after a new way to play, the one it grew from (Survival and Real or fake: Rush; Fastest Finger and Groups: Rank).
    const other = played === "rush" ? "classic" : played === "survival" || played === "real" ? "rush" : played === "fastest" || played === "groups" ? "classic" : "rush", fresh = other === "classic"; // Rank always New (Round 23)
    return h("button", { class: "ru-othermode", type: "button", "data-act": "other-mode", "data-way": other,
      onclick: () => { this.st.set("way", other); if (other === "rush" && this.tot) this.tot({ deck: deck, level: lvl }); else this.start(deck, false, { level: lvl }); } },
      h("span", { class: "pic", "aria-hidden": "true" }, art(WAYS[other].art, 34)),
      h("span", { class: "tx" }, h("b", null, wayName(other), h("span", { class: "on", text: " \u00b7 " + deck.name })), h("small", { text: WAYS[other].line })),
      fresh ? h("span", { class: "ru-newtag", text: tx("New") }) : null,
      h("span", { class: "go", "aria-hidden": "true" }, icon(PATH.next, 18, "currentColor", 3)));
  };
  App.prototype.histAdd = function (x) {
    try { this.st.set("history", [Object.assign({ t: Date.now() }, x)].concat(this.history()).slice(0, HIST_MAX)); } catch (e) { /* nothing to keep it in */ }
  };
  // Round 22: a game with friends that goes on after it ends (a call decided later, a room whose others finish later)
  // updates its own line instead of adding another.
  App.prototype.histPatch = function (match, x, add) {
    try {
      const list = this.history(), i = list.findIndex(match);
      if (i >= 0) { list[i] = Object.assign({}, list[i], x); this.st.set("history", list); } else if (add) this.histAdd(x);
    } catch (e) { /* nothing to keep it in */ }
  };
  App.prototype.history = function () {
    let list = this.st.get("history", null);
    if (!Array.isArray(list)) {
      // The first time: today's puzzles already played come in from their results.
      list = this.st.keys("daily:").map((k) => {
        const r = this.st.get(k, null), day = k.slice(6);
        return r && r.length && /^\d{4}-\d{2}-\d{2}$/.test(day) ? { t: new Date(day + "T12:00:00").getTime(), m: "daily", d: r.deck, l: "normal", s: r.score, n: r.length, r: r.score, of: r.length, mk: r.marks, day: day } : null;
      }).filter(Boolean).sort((a, b) => b.t - a.t);
      this.st.set("history", list);
    }
    return list;
  };
  // A tile anywhere in the game, by its id ("height-3"), with its category.
  App.prototype.cardById = function (id) {
    if (!this.cardMap) { this.cardMap = new Map(); (this.allDecks || this.decks).forEach((d) => d.cards.forEach((c) => this.cardMap.set(c.id, { c: c, d: d }))); }
    return this.cardMap.get(id) || null;
  };
  // This week, Monday to now, on this device.
  App.prototype.weekNow = function () {
    const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).getTime();
    const games = this.history().filter((x) => x.t >= mon && x.m !== "myquiz"), by = {}; // making a quiz isn't a game played
    const tiles = games.reduce((a, x) => a + (x.n || 0), 0), right = games.reduce((a, x) => a + (x.r || 0), 0);
    games.forEach((x) => { if (x.d && x.d !== "all") by[x.d] = (by[x.d] || 0) + 1; });
    const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0];
    return { games: games.length, pct: tiles ? Math.round((100 * right) / tiles) : null, top: top ? this.deckById(top) || null : null };
  };
  const pad2h = (n) => (n < 10 ? "0" : "") + n;
  const dayOfT = (t) => { const d = new Date(t); return d.getFullYear() + "-" + pad2h(d.getMonth() + 1) + "-" + pad2h(d.getDate()); };
  const timeOf = (t) => { try { return new Date(t).toLocaleTimeString(I.lang === "en" ? "en-GB" : I.lang, { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
  // Round 22: games with friends in History (his words, 14 Nov 2026: "In history you should also show games played with
  // friends"): Play together (x.f, with x.w the others' names and x.ro how it ended), a friend's Know me you answered
  // (quiz), your own (myquiz) and Call it (call).
  const FRIEND_M = { quiz: 1, myquiz: 1, call: 1 };
  const isFriendGame = (x) => !!(x.f || FRIEND_M[x.m]);
  const later = () => (root.Triviw && root.Triviw._) || {}; // what more.js and party.js add (findList, LID, eventQ)
  App.prototype.histName = function (x) {
    const dk = this.deckById(x.d);
    if (x.m === "quiz") { const l = later().findList && later().findList(x.li); return l && x.nm ? tx("{name}'s {what}", { name: x.nm, what: l.what }) : tx("Know me"); }
    if (x.m === "myquiz") { const l = later().findList && later().findList(x.li); return l ? tx("Your {what}", { what: l.what }) : tx("Know me"); }
    // Round 28 (his note: "In History I see full sentences ... Why?"): a call is named by its event ("IPL 2027", the part
    // before the colon), never by its whole question.
    if (x.m === "call") { const q = (x.ev && later().eventQ && later().eventQ(x.cc)) || x.q || ""; const at = q.indexOf(":"); return at > 2 && at < 40 ? q.slice(0, at).trim() : tx("Call it"); }
    if (x.m === "tour") return tx("World Tour");
    return dk ? dk.name : x.d === "all" ? tx("Mix") : x.d || "";
  };
  App.prototype.histSub = function (x) {
    const parts = [];
    if (x.m === "quiz" || x.m === "myquiz") { parts.push(tx("Know me")); parts.push(timeOf(x.t)); return parts.join(" · "); }
    if (x.m === "call") { if (this.histName(x) !== tx("Call it")) parts.push(tx("Call it")); parts.push(timeOf(x.t)); return parts.join(" · "); }
    if (x.f && x.w && x.w.length) { parts.push(wayName(x.m === "rush" ? "rush" : "classic")); parts.push(tx("with {names}", { names: x.w.slice(0, 3).join(", ") })); parts.push(timeOf(x.t)); return parts.join(" · "); }
    if (x.m === "daily") parts.push(x.day ? tx("No. {n}", { n: E.dayNumber(x.day, this.o.epoch) }) : tx("Today's puzzle"));
    else if (x.m === "practice") parts.push(tx("Practice@@mode"));
    else if (x.m === "blind") { parts.push(tx("Blind rank")); if (LEVEL_NAMES[x.l]) parts.push(LEVEL_NAMES[x.l]); }
    else { parts.push(wayName(WAYS[x.m] ? x.m : x.m === "rush" ? "rush" : "classic")); if (LEVEL_NAMES[x.l]) parts.push(LEVEL_NAMES[x.l]); }
    if (x.f) parts.push(tx("With friends@@history"));
    parts.push(timeOf(x.t));
    return parts.join(" · ");
  };
  App.prototype.histMarks = function (x) {
    return x.mk ? x.mk : x.tl ? x.tl.filter((p) => p[1] !== 2).map((p) => !!p[1]) : x.pr ? x.pr.map((p) => !!p[2]) : [];
  };
  App.prototype.histResult = function (x) {
    if (x.m === "quiz") return tx("{a} of {b}", { a: x.s, b: x.of });
    if (x.m === "myquiz") return "";
    if (x.m === "call") return x.pts !== undefined ? tx("{a} of {b} points", { a: x.pts, b: x.most }) : "";
    // A game with friends, once everyone has finished: who won.
    if (x.ro) return x.ro === "me" ? tx("You won") : x.ro === "tie" ? tx("A tie for first") : tx("{name} won", { name: x.ro });
    if (x.m === "groups") return tx("{a} of {b} groups", { a: x.s, b: 4 });
    return x.m === "daily" || x.m === "practice" || x.m === "blind" || x.m === "fastest" || x.m === "real" ? tx("{a} of {b}", { a: x.s, b: x.of || x.n }) : tx("{n} right", { n: x.s });
  };
  /* "Best" (Round 22, his pick: "I see new best on a lot of cards. It should only be on one card"): only on the game that
   * holds your record for its category, way and difficulty. Each game that set a record was marked when it did (b); the
   * newest of those for each record is the one that holds it now. Games with friends never set one. */
  const bestKey = (x) => x.m + "|" + x.d + "|" + x.l + "|" + x.t;
  App.prototype.bestHolders = function () {
    const seen = {}, out = new Set();
    this.history().forEach((x) => { if (!x.b || isFriendGame(x)) return; const k = x.m + "|" + x.d + "|" + x.l; if (!seen[k]) { seen[k] = 1; out.add(bestKey(x)); } });
    return out;
  };
  // Play it again: the same category, way and difficulty (from a game in History, or a best).
  App.prototype.histAgain = function (x) {
    const dk = this.deckById(x.d);
    // Round 29: every game climbs now, so a record from an older level plays again as a climbing game.
    if ((x.m === "classic" || x.m === "tour") && (dk || x.d === "all")) return () => { this.st.set("way", "classic"); if (dk) this.playCategory(dk); else this.playMix(); };
    if (x.m === "rush" || x.m === "survival") return () => { this.tot({ deck: dk || null, surv: x.m === "survival" }); };
    if (x.m === "real" && this.realGame) return () => { this.realGame({ deck: dk || null }); };
    if (WAYS[x.m] && this.playWay) return () => { this.playWay(x.m, dk || null, {}); };
    return null;
  };
  // A friend game's picture: its box's own drawing on its colour (src/more.js LID), as on the Friends page.
  const friendPic = (key, colour) => { const p = h("span", { class: "ru-win ru-fpic", style: "background:" + colour, "aria-hidden": "true" }); if (later().LID) p.innerHTML = '<svg viewBox="0 0 120 120" width="100%" height="100%">' + later().LID[key] + "</svg>"; return p; };
  App.prototype.histRow = function (x, i, holders) {
    const dk = this.deckById(x.d);
    const open = x.m === "quiz" || x.m === "myquiz" ? () => this.openQuiz && this.openQuiz(x.qc) : x.m === "call" ? () => this.openCall && this.openCall(x.cc) : () => this.histGame(x);
    const pic = x.m === "quiz" || x.m === "myquiz" ? friendPic("knowme", "#D6247A") : x.m === "call" ? friendPic("callit", "#12844D") : dk ? this.thumb(dk, 40) : win(x.m === "tour" ? "tour" : "mix", 40);
    const res = this.histResult(x), best = holders && holders.has(bestKey(x));
    return h("button", { class: "ru-hgame" + (isFriendGame(x) ? " friend" : ""), type: "button", "data-hist": String(i), "data-mode": x.m, "data-code": x.qc || x.cc || x.rc || null, onclick: open },
      pic,
      h("span", { class: "tx" }, h("b", { text: this.histName(x) }), h("small", { text: this.histSub(x) })),
      h("span", { class: "res" }, res ? h("b", null, bigNums(res)) : icon(PATH.next, 18, "currentColor", 2.4),
        x.ro ? h("small", { text: tx("{n} right", { n: x.s }) }) : null,
        best ? h("span", { class: "ru-hbadge", text: tx("Best") }) : x.md ? h("span", { class: "ru-hbadge md", "data-m": x.md, text: medalName(x.md) }) : null));
  };
  // A long name ("Fußball-Ablösesumme" on a 320 phone) gets a little smaller rather than broken; again as the page settles.
  // A long word on a small button row ("Herausfordern" at 320 px) gets a little smaller instead of touching the edges.
  App.prototype.fitButtons = function (box) {
    const run = () => box.querySelectorAll(".ru-actions-row .ru-btn").forEach((b) => fitName(b, 12));
    run(); requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  };
  App.prototype.fitHistory = function () {
    const run = () => this.el.querySelectorAll(".ru-hgame .tx b, .ru-rvhead .tx b, .ru-bestcard .nm").forEach((n) => fitName(n, 11.5));
    run(); requestAnimationFrame(run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(run));
  };
  /* Your bests (Round 22, his pick): under This week, one small card per record, newest played first; a tap plays it again.
   * Read from the bests the game keeps (Classic: most in a row per category and difficulty; Rush: most right; World Tour). */
  App.prototype.bestsList = function (all) {
    const last = {}, out = [];
    this.history().forEach((x) => { const k = (x.m === "daily" ? "classic" : x.m) + "|" + x.d + "|" + x.l; if (!last[k]) last[k] = x.t; });
    const add = (m, d, l, n) => { if (!(n > 0) || !(l in LEVEL_NAMES) || (d !== "all" && !!!this.deckById(d))) return; out.push({ m: m, d: d, l: l, n: n, t: last[m + "|" + d + "|" + l] || 0 }); };
    this.st.keys("best:").forEach((k) => { const p = k.split(":"); if (p.length === 3) add("classic", p[2], p[1], +this.st.get(k, 0)); });
    this.st.keys("rush2:best:").forEach((k) => { const p = k.split(":"); if (p.length === 4) add("rush", p[3], p[2], +this.st.get(k, 0)); });
    // Round 29 (D1): every way's best per category: Rush with no clock (it was Survival) and the Quiz too.
    this.st.keys("surv:best:").forEach((k) => { const p = k.split(":"); if (p.length === 4) add("survival", p[3], p[2], +this.st.get(k, 0)); });
    this.st.keys("real:best:").forEach((k) => { const p = k.split(":"); if (p.length === 4) add("real", p[3], p[2], +this.st.get(k, 0)); });
    this.st.keys("tour:best:").forEach((k) => { const p = k.split(":"); if (p.length === 3) add("tour", "all", p[2], +this.st.get(k, 0)); });
    const sorted = out.sort((a, b) => b.t - a.t || b.n - a.n);
    return all ? sorted : sorted.slice(0, 12);
  };
  /* History's top, Round 23 (his pick C, "one line each"): This week in one slim line with its heading, and Your bests in
   * another: the 3 latest records as small pills, the line opens them all. */
  App.prototype.bestsStrip = function () {
    const list = this.bestsList();
    if (!list.length) return null;
    return h("button", { class: "ru-card ru-hline ru-hbests", type: "button", "data-act": "bests", "aria-label": tx("Your bests"), onclick: () => this.bestsPage() },
      h("b", { class: "k", text: tx("Your bests") }),
      h("span", { class: "pills" }, list.slice(0, 3).map((b) => h("span", { class: "pill", "data-best": b.m + ":" + b.d + ":" + b.l },
        win(b.d !== "all" ? b.d : b.m === "tour" ? "tour" : "mix", 22), h("b", { text: String(b.n) })))),
      icon(PATH.next, 18, "currentColor", 2.6));
  };
  // A way's name as players see it now (Round 29): Rush with its clock, the Quiz, Rank.
  App.prototype.wayLabel = function (m) {
    return m === "survival" ? tx("Rush") + " \u00b7 \u221E s" : m === "rush" ? tx("Rush") + " \u00b7 " + tx("{n} s", { n: 60 }) : m === "real" ? tx("Quiz") : m === "tour" ? tx("World Tour") : wayName("classic");
  };
  App.prototype.bestsPage = function () {
    const list = this.bestsList(true);
    // Opened from You (Round 28 moved records there): You's tab stays lit and Back goes to You (the design sweep's D9).
    this.page("bests", "you", [
      pageHead(tx("Your bests"), () => this.you()),
      h("div", { class: "ru-bestlist" }, list.map((b) => {
        const dk = this.deckById(b.d), go = this.histAgain(b);
        return h("button", { class: "ru-bestcard", type: "button", "data-best": b.m + ":" + b.d + ":" + b.l, onclick: go || null },
          win(dk ? dk.id : b.m === "tour" ? "tour" : "mix", 38),
          h("span", { class: "tx" }, h("b", { class: "nm", text: b.m === "tour" ? tx("World Tour") : dk ? dk.name : tx("Mix") }),
            h("small", { text: this.wayLabel(b.m) + (LEVEL_NAMES[b.l] ? " \u00b7 " + LEVEL_NAMES[b.l] : "") })),
          h("b", { class: "v", text: b.m === "classic" ? tx("{n} in a row", { n: b.n }) : b.m === "real" ? tx("{a} of {b}", { a: b.n, b: 10 }) : tx("{n} right", { n: b.n }) }));
      }))
    ]);
  };
  App.prototype.notebook = function (tab) {
    if (this.cardsAll === false) { this.whenCards(() => this.notebook(tab)); return; }
    const which = tab === "practise" ? "practise" : "games";
    const notes = this.st.get("notes", {}), waiting = Object.keys(notes).filter((k) => !notes[k].ok);
    const w = this.weekNow(), all = this.history();
    const stat = (v, words, cls) => h("div", { class: "st" + (cls ? " " + cls : "") }, h("b", { text: String(v) }), h("span", { text: words }));
    void stat;
    const week = h("section", { class: "ru-card ru-hline ru-hweek", "aria-label": tx("This week") },
      h("span", { class: "tx" }, h("b", { class: "k", text: tx("This week") }),
        h("span", { class: "v" }, bigNums(plural(w.games, "game", "games") + (w.pct === null ? "" : " \u00b7 " + I.pct(w.pct) + " " + tx("placed right"))))),
      w.games ? h("button", { class: "ru-btn ru-weekshare", type: "button", "data-act": "week-share", onclick: (e) => this.shareWeek(w, e.currentTarget) }, icon(PATH.share || PATH.next, 16, "currentColor", 2.4), h("span", { text: tx("Share") })) : null);
    const today = dayOfT(Date.now()), yest = dayOfT(Date.now() - 86400000);
    const dayName = (t) => { const k = dayOfT(t); return k === today ? tx("Today") : k === yest ? tx("Yesterday") : I.date(new Date(k + "T12:00:00Z"), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); };
    let body, chips = null;
    if (which === "games") {
      // All, Solo, With friends (his pick, Round 22); the choice is remembered.
      const f = ["all", "solo", "friends"].indexOf(this.st.get("histFilter", "all")) >= 0 ? this.st.get("histFilter", "all") : "all";
      const list = all.filter((x) => (f === "all" ? true : f === "friends" ? isFriendGame(x) : !isFriendGame(x)));
      const chip = (k, words) => h("button", { type: "button", "data-hfilter": k, "aria-pressed": String(f === k), text: words, onclick: () => { this.st.set("histFilter", k); this.notebook("games"); } });
      chips = all.length ? h("div", { class: "ru-hfilter", role: "group", "aria-label": tx("Games@@history") }, chip("all", tx("All@@history")), chip("solo", tx("Solo")), chip("friends", tx("With friends@@history"))) : null;
      if (!list.length) body = f === "friends" && all.length
        ? h("section", { class: "ru-card ru-nfirst" }, h("h2", { text: tx("No games with friends yet") }),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "notes-friends", text: tx("Play with a friend"), onclick: () => (this.friends ? this.friends() : this.home()) }))
        : h("section", { class: "ru-card ru-nfirst" }, h("span", { class: "art", "aria-hidden": "true" }, art("books", 76)), h("h2", { text: tx("Nothing here yet") }),
          h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "notes-play", text: tx("Play a game"), onclick: () => (this.playNow ? this.playNow() : this.home()) }));
      else {
        const holders = this.bestHolders(), groups = [];
        list.forEach((x) => { const k = dayOfT(x.t); let g = groups[groups.length - 1]; if (!g || g.k !== k) groups.push(g = { k: k, t: x.t, rows: [] }); g.rows.push(this.histRow(x, all.indexOf(x), holders)); });
        body = groups.map((g) => h("section", { class: "ru-hday", "aria-label": g.k }, h("h3", { text: dayName(g.t) }), g.rows));
        this.histCallsFresh(list);
      }
    } else {
      /* To practise (Round 22, his pick 3b: "Practice area isn't well managed, Group the tiles under one game"): one card for
       * each game you missed tiles in, newest first, the tiles by name only (the answers stay for the game), one Practise
       * button; a tap on a tile shows its fact. Tiles missed before History kept the game come last, one card per category. */
      const left = new Set(waiting), cardOf = (dk, id) => dk.cards.find((c) => c.id === id), groups = [];
      all.forEach((x) => {
        if (!x.tl || !left.size) return;
        const dk = this.deckById(x.d);
        if (!dk) return;
        const cards = x.tl.filter((p) => p[1] === 0 && left.has(p[0])).map((p) => { left.delete(p[0]); return cardOf(dk, p[0]); }).filter(Boolean);
        if (cards.length) groups.push({ dk: dk, cards: cards, when: dayName(x.t) + " \u00b7 " + (x.m === "daily" ? (x.day ? tx("No. {n}", { n: E.dayNumber(x.day, this.o.epoch) }) : tx("Today's puzzle")) : x.m === "practice" ? tx("Practice@@mode") : wayName("classic")) + " \u00b7 " + timeOf(x.t), key: String(x.t) });
      });
      const rest = {};
      left.forEach((id) => { const dk = notes[id] && this.deckById(notes[id].d), c = dk && cardOf(dk, id); if (c) (rest[dk.id] = rest[dk.id] || { dk: dk, cards: [], when: tx("Earlier"), key: "earlier-" + dk.id }).cards.push(c); });
      Object.keys(rest).forEach((k) => groups.push(rest[k]));
      body = groups.length ? groups.map((g) => h("section", { class: "ru-card ru-pgame", "data-pgame": g.key, "aria-label": g.dk.name },
          h("div", { class: "hd" }, win(g.dk.id, 34), h("span", { class: "tx" }, h("b", { text: g.dk.name }), h("small", { text: g.when })),
            h("button", { class: "ru-btn ru-btn-primary ru-practise", type: "button", "data-practise": g.dk.id, text: tx("Practise {n}", { n: g.cards.length }), onclick: () => this.practise(g.dk, g.cards) })),
          h("div", { class: "ru-ptiles" }, g.cards.map((c) => h("button", { class: "ru-ptile", type: "button", "data-note": c.id, text: c.label, onclick: () => this.showDetail({ card: c }, g.dk) })))))
        : h("p", { class: "ru-nempty", text: tx("Nothing to practise") });
    }
    this.page("notes", "learned", [
      h("header", { class: "ru-top" }, h("h1", { class: "ru-page-title", text: tx("History@@tab") })),
      this.folio ? this.folio() : null,
      week,
      // Round 29 (his pick: Past puzzles "In History"): every day's game you missed, one row.
      this.o.daily ? h("div", { class: "ru-hlist ru-hpastrow" }, h("button", { class: "ru-hrow", type: "button", "data-act": "archive", onclick: () => this.archive("notes") },
        icon(PATH.history, 22, "currentColor", 2.3), h("span", { text: tx("Past puzzles") }), icon(PATH.next, 16, "currentColor", 2.6))) : null,
      h("div", { class: "ru-ntabs", role: "tablist" },
        h("button", { type: "button", role: "tab", "aria-selected": String(which === "games"), "data-ntab": "games", text: tx("Games@@history"), onclick: () => this.notebook("games") }),
        h("button", { type: "button", role: "tab", "aria-selected": String(which === "practise"), "data-ntab": "practise", text: tx("To practise ({n})", { n: waiting.length }), onclick: () => this.notebook("practise") })),
      chips,
      body
    ]);
    this.fitHistory();
  };
  // A call in History that has been decided since you last looked says so (one request for all of them).
  App.prototype.histCallsFresh = function (list) {
    if (!list.some((x) => x.m === "call" && x.pts === undefined) || !this.callStatus) return;
    this.callStatus().then((stat) => {
      if (this.el.dataset.state !== "notes") return;
      (this.unseenResults ? this.unseenResults(stat) : []).forEach((x) => {
        const row = this.el.querySelector('.ru-hgame[data-mode=call][data-code="' + x.code + '"] .res');
        if (row) refill(row, h("b", { class: "fresh", text: tx("Results are in") }));
      });
    });
  };
  /* Review (Round 23, his words, 14 Nov 2026: "once the game gets over, give the option to the players to review the game.
   * Make this Review feature a major addition. It has to be simple, clean, easy to use, yet full of necessary features. It
   * comes after a game in Rush or Classic and also where it should be in History"; his pick: every answer in a list, "with
   * way better design"). One page for a game just played (its end screen's Review) and for any game in History:
   * - on top, the game: its category, mode, difficulty and time, the result, the squares, then Right / Missed / Best run;
   * - All or Missed;
   * - every answer: a Rush pair as two lines, the higher on top in green with its number, your pick marked You; a Rank tile in
   *   its true place with its number, how far off a miss was (games from Round 23 on keep that), the starting tile marked;
   * - a tap on an answer opens its facts; at the bottom, Practise the missed tiles (Rank) and Play again. */
  App.prototype.histGame = function (x) { this.review(x, "history"); };
  App.prototype.review = function (x, from) {
    if (!x) { this.home(); return; }
    this.reviewFrom = from;
    const dk = this.deckById(x.d), fmt = (o) => E.format(o.c.value, o.d.format);
    const back = from === "end" ? () => this.home() : () => this.notebook("games");
    const ms = this.histMarks(x);
    let run = 0, bestRun = 0; ms.forEach((ok) => { run = ok ? run + 1 : 0; bestRun = Math.max(bestRun, run); });
    let items = [];
    if (x.pr) items = x.pr.map((p, i) => { const a = this.cardById(p[0]), b = this.cardById(p[1]); if (!a || !b) return null; const hi = a.c.value >= b.c.value ? a : b, lo = hi === a ? b : a; return { pair: true, i: i, ok: !!p[2], hi: hi, lo: lo, pick: p[2] ? hi : lo }; }).filter(Boolean);
    else if (x.tl) items = x.tl.map((p) => Object.assign({ f: p[1], off: p[2] }, this.cardById(p[0]))).filter((o) => o.c).sort((a, b) => b.c.value - a.c.value).map((o, i) => ({ tile: true, i: i, o: o, ok: o.f !== 0, start: o.f === 2 }));
    const missed = items.filter((it) => !it.ok), holds = this.bestHolders().has(bestKey(x));
    const stat = (k, v) => h("div", { class: "st" }, h("small", { text: k }), h("b", { text: String(v) }));
    const head = h("section", { class: "ru-card ru-rvhead" },
      h("div", { class: "top" },
        x.m === "quiz" || x.m === "call" ? null : win(dk ? dk.id : x.m === "tour" ? "tour" : "mix", 46),
        h("span", { class: "tx" }, h("b", { text: this.histName(x) }), h("small", { text: this.histSub(x) })),
        h("span", { class: "sc" }, h("b", { text: this.histResult(x) }), holds ? h("span", { class: "ru-hbadge", text: tx("Best") }) : x.md ? h("span", { class: "ru-hbadge md", "data-m": x.md, text: medalName(x.md) }) : null)),
      ms.length ? h("div", { class: "ru-hmarks" }, marks(ms)) : null,
      h("div", { class: "sts" }, stat(tx("Right"), ms.filter(Boolean).length), stat(tx("Missed"), ms.filter((ok) => !ok).length), stat(tx("Best run"), bestRun)));
    const facts = (o) => { const f = o.c.fact || o.c.detail, yt = this.ytButton ? this.ytButton(o.c) : null; if (yt) yt.addEventListener("click", (e) => e.stopPropagation()); return f || yt ? h("div", { class: "ru-rvfact" }, f ? h("p", null, items.length && items[0].pair ? h("b", { text: o.c.label + ": " }) : null, f) : null, yt) : null; };
    const row = (it) => {
      const cls = it.pair ? (it.ok ? "ok" : "no") : it.start ? "start" : it.ok ? "ok" : it.o.off === 1 ? "near" : "no";
      const more = it.pair ? [facts(it.hi), facts(it.lo)].filter(Boolean) : [facts(it.o)].filter(Boolean);
      const line = (o, top) => h("span", { class: "ln" + (top ? " hi" : "") + (o === it.pick ? " you" : "") },
        h("span", { class: "nm" }, h("b", { text: o.c.label }), o === it.pick ? h("i", { class: "you", text: tx("You") }) : null),
        h("span", { class: "v", "data-v": String(o.c.value), text: fmt(o) }));
      const body = it.pair ? h("span", { class: "cmp" }, line(it.hi, true), line(it.lo, false))
        : h("span", { class: "one" }, h("span", { class: "nm" }, h("b", { text: it.o.c.label }),
            it.start ? h("small", { text: tx("Starting tile") }) : !it.ok && it.o.off > 0 ? h("small", { text: plural(it.o.off, "place off", "places off") }) : null),
          h("span", { class: "v", text: fmt(it.o) }));
      const el = h("button", { class: "ru-rvrow " + (it.pair ? "pair " : "tile ") + cls, type: "button", "data-ok": String(!!it.ok), "aria-expanded": "false", onclick: () => { if (!more.length) return; const open = el.classList.toggle("open"); el.setAttribute("aria-expanded", String(open)); } },
        h("span", { class: "n", "aria-hidden": "true", text: String(it.i + 1) }), body,
        it.start ? null : h("span", { class: "mk", role: "img", "aria-label": it.ok ? tx("Right") : tx("Wrong") }, icon(it.ok ? TICK : CROSS, 14, "currentColor", 3.4)),
        more.length ? h("span", { class: "more" }, more) : null,
        // Round 27 (B1, B9): how often players get this one right, once 20 have answered it.
        (() => { const id = it.pair ? it.hi.c.id : it.o.c.id, st = crowd[id]; if (!st || st[0] < 20) return null; const pct = Math.round((100 * st[1]) / st[0]);
          return h("span", { class: "ru-crowd", "data-hard": String(pct < 40) }, h("i", { style: "width:" + pct + "%" }), h("small", { text: tx("{n}% of players get this right", { n: pct }) })); })());
      return el;
    };
    const list = h("div", { class: "ru-rvlist" });
    let show = "all", crowd = {};
    const draw = () => refill(list, (show === "missed" ? missed : items).map(row));
    const chip = (k, words, n) => h("button", { type: "button", "data-rvfilter": k, "aria-pressed": String(show === k), onclick: (e) => { show = k; chips.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); draw(); } }, h("span", { text: words }), h("b", { text: String(n) }));
    const chips = items.length ? h("div", { class: "ru-hfilter ru-rvfilter", role: "group" }, chip("all", tx("All@@history"), items.length), chip("missed", tx("Missed"), missed.length)) : null;
    draw();
    if (this.crowdOf && items.length) this.crowdOf(items.map((it) => (it.pair ? it.hi.c.id : it.o.c.id))).then((d) => { if (d && Object.keys(d).length && list.isConnected) { crowd = d; draw(); } });
    const missedTiles = x.tl && dk ? missed.filter((it) => it.tile).map((it) => it.o.c) : [];
    const again = this.histAgain(x.m === "daily" ? Object.assign({}, x, { m: "classic" }) : x);
    const bar = again || missedTiles.length ? h("div", { class: "ru-rvbar" },
      missedTiles.length ? h("button", { class: "ru-btn", type: "button", "data-act": "rv-practise", text: tx("Practise {n}", { n: missedTiles.length }), onclick: () => this.practise(dk, missedTiles) }) : null,
      again ? h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "hist-again", text: tx("Play again"), onclick: again }) : null) : null;
    this.page("review", from === "end" ? null : "learned", [pageHead(tx("Review"), back), head, chips,
      dk && dk.top && items.length && items[0].tile ? h("p", { class: "ru-rvsign", text: "\u2191 " + dk.top }) : null,
      list,
      dk && dk.bottom && items.length && items[0].tile ? h("p", { class: "ru-rvsign", text: "\u2193 " + dk.bottom }) : null,
      bar]);
    this.fitHistory();
  };

  // A short game of just these tiles, starting from one you don't have to place.
  App.prototype.practise = function (deck, cards) {
    const ids = cards.map((c) => c.id), others = deck.cards.filter((c) => ids.indexOf(c.id) < 0);
    const first = others[Math.floor(Math.random() * others.length)];
    this.start(deck, false, { mode: "practice", order: [first.id].concat(ids), length: ids.length });
  };

  // ---- World Tour: a new category every few tiles, and your hearts carry on ---------

  App.prototype.tourBest = function (level) { return this.st.get("tour:best:" + level, 0); };

  // Eight categories, spread across the regions, no two alike.
  App.prototype.pickStops = function (rand) {
    const groups = {}, r = rand || Math.random;
    // A shared tour (a seed: a room) picks only from the categories everyone has: the India-only ones (Bollywood) aren't on
    // a phone elsewhere, so a tour between India and Europe went to different stops (found in Round 25's room test).
    const pool = rand ? this.sharedMix(null) : this.soloMix();
    pool.slice().sort((a, b) => (rand ? (a.id < b.id ? -1 : 1) : 0)).map((d) => [r(), d]).sort((a, b) => a[0] - b[0]).forEach(([, d]) => { (groups[d.group || "More"] = groups[d.group || "More"] || []).push(d); });
    const names = Object.keys(groups).sort().map((n) => [r(), n]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), out = [];
    for (let i = 0; out.length < Math.min(TOUR_STOPS, pool.length); i++) {
      const list = groups[names[i % names.length]];
      if (list.length) out.push(list.pop());
    }
    return out;
  };

  App.prototype.startTour = function (given) {
    const level = given ? given.level : this.level();
    const friends = given && given.room ? given : null;
    if (!friends && this.dropRoom) this.dropRoom();
    const stops = friends ? this.pickStops(E.rng(given.seed)) : given ? given.stops.map((x) => x.deck) : this.pickStops();
    this.tour = { level: level, stops: stops, at: 0, right: 0, lives: E.LIVES, misses: [], marks: [], played: [], given: friends ? null : given || null, startedBest: this.tourBest(level), seed: friends ? given.seed : null };
    this.nextStop(false);
  };

  App.prototype.nextStop = function (clean, saved) {
    const t = this.tour, deck = t.stops[t.at], given = t.given && t.given.stops[t.at];
    if (clean && t.lives < E.LIVES) t.lives++;
    this.start(deck, false, { mode: "tour", level: t.level, length: TOUR_TILES, lives: t.lives, order: saved || (given ? given.order : undefined), resumed: !!saved, rand: t.seed ? E.rng(t.seed + t.at + 1) : undefined, avoid: t.seed ? [] : undefined, quiet: !!t.seed, room: !!t.seed });
    this.saveCarry();
    const go = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: t.at ? tx("Next stop") : tx("Start"), "data-act": "go" });
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-stop-title" },
      h("span", { class: "ru-chip", text: tx("World Tour") }),
      h("div", { class: "ru-trip", "aria-hidden": "true" }, t.stops.map((_, i) => h("i", { "data-s": i < t.at ? "done" : i === t.at ? "now" : "next" }))),
      h("h3", { id: "ru-stop-title", text: t.at ? tx("Next stop: {deck}", { deck: deck.name }) : tx("First stop: {deck}", { deck: deck.name }) }),
      // The board's own sign says which end is top; the card says only what the board can't.
      t.at > 0 && clean && this.tourHealed ? h("p", { text: tx("Clean stop, one heart back") }) : null,
      go);
    const close = this.overlay(card, null, true);
    go.addEventListener("click", () => { close(); if (this.hand && !this.pointer) this.hand.focus({ preventScroll: true }); });
    go.focus({ preventScroll: true });
    this.say(t.at ? tx("Next stop: {deck}", { deck: deck.name }) : tx("First stop: {deck}", { deck: deck.name }));
  };

  // After the last tile of a stop: on to the next one, or the end of the tour.
  App.prototype.finishStop = function () {
    const t = this.tour, g = this.g;
    t.right += g.score;
    t.lives = g.lives;
    t.misses = t.misses.concat(this.misses);
    t.marks = t.marks.concat(g.placements.map((p) => p.correct));
    t.played.push({ deck: this.deck, order: g.dealt.slice() });
    t.at++;
    if (g.lives <= 0 || t.at >= t.stops.length) { this.end(); return; }
    const clean = g.placements.every((p) => p.correct);
    this.tourHealed = clean && t.lives < E.LIVES;
    this.nextStop(clean);
  };

  // ---- Challenge: your tiles in a link. No accounts, nothing stored anywhere else ----

  function b64(text) { return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(code) { return decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/")))); }
  const tileIndex = (deck, id) => deck.cards.findIndex((c) => c.id === id).toString(36);

  // A tile is written as its place in its deck. The deck's size is included, so a
  // link made before a deck changed is turned away rather than dealing other tiles.
  App.prototype.challengeCode = function (score, level, stops) {
    return b64(JSON.stringify([score, level, stops.map((x) => [x.deck.id, x.deck.cards.length, x.order.map((id) => tileIndex(x.deck, id)).join(".")])]));
  };
  App.prototype.readChallenge = function (code) {
    try {
      const [score, level, stops] = JSON.parse(unb64(code));
      if (!Number.isInteger(score) || !E.LEVELS[level] || !Array.isArray(stops) || !stops.length) return null;
      const out = stops.map(([id, size, list]) => {
        const deck = this.deckById(id);
        if (!deck || deck.cards.length !== size) throw new Error("an older deck");
        const order = String(list).split(".").filter(Boolean).map((x) => deck.cards[parseInt(x, 36)].id);
        return { deck: deck, order: order };
      });
      return { score: score, level: level, stops: out };
    } catch (e) { return null; }
  };

  App.prototype.openChallenge = function () {
    if (this.o.challenges === false || !root.location || !root.URLSearchParams) return;
    const code = new URLSearchParams(location.search).get("c");
    if (!code) return;
    const c = this.readChallenge(code), q0 = new URLSearchParams(location.search);
    if (c) { c.code = code; const X = root.Triviw && root.Triviw._ || {}; c.by = X.goodBy ? X.goodBy(q0.get("by")) : null; c.name = X.goodName ? X.goodName(q0.get("fn")) : null; } // Round 29: who sent it
    if (root.history && history.replaceState) { const u = new URL(location.href); u.searchParams.delete("c"); history.replaceState(null, "", u); }
    if (!c) { this.say(tx("That link is from an older version of the game")); return; }
    const tourLink = c.stops.length > 1;
    const yes = h("button", { class: "ru-btn ru-btn-primary", type: "button", text: tx("Play"), "data-act": "accept" });
    const no = h("button", { class: "ru-btn", type: "button", text: tx("Not now"), "data-act": "decline" });
    const card = h("section", { class: "ru-stopcard", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-chal-title" },
      h("span", { class: "ru-chip", text: c.name ? tx("{name} challenged you", { name: c.name }) : tx("A friend challenged you") }),
      h("h3", { id: "ru-chal-title", text: tx("Can you beat {n}?", { n: c.score }) }),
      h("p", { text: (tourLink ? tx("World Tour") : c.stops[0].deck.name) + " · " + LEVEL_NAMES[c.level] }),
      yes, no);
    const close = this.overlay(card, null, true);
    no.addEventListener("click", () => close());
    yes.addEventListener("click", () => {
      close();
      if (tourLink) this.startTour({ level: c.level, score: c.score, stops: c.stops });
      else this.start(c.stops[0].deck, false, { mode: "challenge", level: c.level, order: c.stops[0].order, challenge: c });
    });
    yes.focus({ preventScroll: true });
  };

  App.prototype.buildGame = function () {
    const d = this.deck;
    this.pageNow = { state: "game", tab: null }; // the page after a game slides in, as from a page opened
    // A game wears its difficulty's world; today's puzzle and practice wear Medium's.
    // Today's puzzle and practice have tiles of their own, but wear the difficulty you chose, like every other screen
    // (his note, 11 Nov 2026: "the whole UI/UX should change accordingly").
    this.playLvl = this.mode === "daily" || this.mode === "practice" ? this.level() : this.lvl;
    this.skin("classic");
    if (this.armBack) this.armBack();
    if (this.el.dataset.paged !== undefined) { delete this.el.dataset.paged; if (this.el.dataset.scroll === "page") root.scrollTo(0, 0); }
    this.hearts = Array.from({ length: this.g.maxLives }, () => h("span", { class: "ru-heart", "data-on": "true" },
      s("svg", { viewBox: "0 0 28 26", "aria-hidden": "true" }, s("path", { class: "gone", d: HEART }), s("path", { class: "full", d: HEART }))));
    this.heartBox = h("div", { class: "ru-hearts", role: "img" }, this.hearts);
    this.streakEl = h("div", { class: "ru-streak" });
    this.statStreak = h("b");
    this.statBest = h("b");
    const info = h("div", { class: "ru-info" },
      h("div", { class: "ru-bar" },
        h("button", { class: "ru-plain", type: "button", "data-act": "exit", "aria-label": tx("Exit"), title: tx("Exit"), onclick: () => { if (this.roomQuit) this.roomQuit(); this.goBack(); } }, icon(CROSS, 22, "currentColor", 3)),
        h("div", { class: "ru-titlebox" },
          h("span", { class: "ru-gameart", "aria-hidden": "true" }, win(d.id, 62)),
          h("h2", { class: "ru-title", text: d.name }),
          this.mode === "daily" || this.mode === "practice" ? null : h("span", { class: "ru-title-level", role: "img", "aria-label": tx("Difficulty: {level}", { level: LEVEL_NAMES[this.lvl] }), title: LEVEL_NAMES[this.lvl] }, levelBars(this.lvl), h("span", { text: LEVEL_NAMES[this.lvl] }))),
        this.helpButtons(() => this.showHints()),
        this.heartBox, this.streakEl),
      h("div", { class: "ru-sidestats" },
        h("div", { class: "ru-stat" }, h("span", { text: this.mode === "daily" || this.mode === "practice" ? tx("Placed") : this.mode === "tour" || this.mode === "room" ? tx("Right") : tx("In a row") }), this.statStreak),
        this.mode === "classic" ? h("div", { class: "ru-stat" }, h("span", { text: tx("Best") }), this.statBest) : null));
    if (this.gameExtras) this.gameExtras(info);
    this.track = h("div", { class: "ru-track" });
    /* The two ends of the scale sit on the panel, not in the scrolling path (round 3): a tile
     * passing under one used to leave "st water" peeking out. The path fades under them. */
    this.board = h("div", { class: "ru-board", role: "group", "aria-label": tx("{name}, {top} at the top", { name: d.name, top: d.top || tx("Highest") }), "data-top": "true", "data-end": "true", onscroll: () => this.boardEdges() }, this.track);
    this.wrap = h("div", { class: "ru-boardwrap" }, this.board,
      // His note, 13 Nov 2026: "it takes 2 seconds for people to see the lines most expensive vs cheap": bigger, with an arrow.
      h("span", { class: "ru-sign up" }, h("i", { class: "ar", "aria-hidden": "true" }, icon("M12 19V5M6 11l6-6 6 6", 15, "currentColor", 3.2)), h("span", { class: "w", text: d.top || tx("Highest") })),
      h("span", { class: "ru-sign down" }, h("i", { class: "ar", "aria-hidden": "true" }, icon("M12 5v14M6 13l6 6 6-6", 15, "currentColor", 3.2)), h("span", { class: "w", text: d.bottom || tx("Lowest") })));
    // On a computer Rush's clock goes across the top of the path, where the eyes are.
    if (this.el.clientWidth >= 900) { const rb = info.querySelector(".ru-rushbar"); if (rb) this.wrap.prepend(rb); }
    this.tray = h("div", { class: "ru-tray" });
    this.game = h("div", { class: "ru-game" }, info, this.wrap, this.tray);
    this.screen.replaceChildren(this.game);
    this.titleEl = info.querySelector(".ru-title");
    // The path's fixed pieces: hills and clouds, the road and its finish.
    this.scenery = s("svg", { class: "ru-scenery", "aria-hidden": "true" });
    if (this.roomStrip) { const strip = this.roomStrip(); if (strip) { const rb = info.querySelector(".ru-rushbar"); if (rb) rb.after(strip); else info.append(strip); } }
    this.roadR = s("path", { class: "r" });
    this.roadD = s("path", { class: "d" });
    this.flag = s("g", { class: "ru-flag" });
    this.road = s("svg", { class: "ru-road", "aria-hidden": "true" }, this.roadR, this.roadD, this.flag);
    this.track.append(this.scenery, this.road);
    this.wireTray();
    this.updateStatus();
  };

  App.prototype.updateStatus = function () {
    const g = this.g;
    this.hearts.forEach((el, i) => { el.dataset.on = String(i < g.lives); });
    this.heartBox.setAttribute("aria-label", tx("{lives} left", { lives: plural(g.lives, "life", "lives") }));
    // A long name takes two smaller lines rather than losing its end.
    this.titleEl.classList.remove("two");
    this.titleEl.style.fontSize = "";
    if (this.titleEl.scrollWidth > this.titleEl.clientWidth) {
      if (I.lang !== "en") fitText(this.titleEl, 12.5);
      if (this.titleEl.scrollWidth > this.titleEl.clientWidth) { this.titleEl.style.fontSize = ""; this.titleEl.classList.add("two"); }
    }
    if (this.mode === "daily" || this.mode === "practice") {
      const total = g.length || this.o.dailyLength; // Round 29: today's game has 10 tiles from CLIMB_FROM
      this.streakEl.replaceChildren(h("b", { text: tx("{a} of {b}", { a: g.placements.length, b: total }) }));
      this.statStreak.textContent = tx("{a} of {b}", { a: g.placements.length, b: total });
    } else if (this.mode === "room") {
      refill(this.streakEl, rich("{n} right", { n: h("b", { text: String(g.score) }) }));
      this.statStreak.textContent = String(g.score);
    } else if (this.mode === "tour") {
      const right = this.tour.right + g.score;
      refill(this.streakEl, rich("{n} right", { n: h("b", { text: String(right) }) }));
      this.statStreak.textContent = String(right);
    } else {
      refill(this.streakEl, rich("{n} in a row", { n: h("b", { text: String(g.streak) }) }));
      this.statStreak.textContent = String(g.streak);
      this.statBest.textContent = String(Math.max(this.bestAtStart, g.bestStreak));
    }
  };

  // ---- the path: where everything wants to be ----------------------------------

  /* Measured from the bottom of the track, points go: space 0, tile 0, space 1,
   * tile 1, ... space n. A short path stretches to fill the board and is centred;
   * as tiles arrive it closes up, and then the board scrolls. */
  App.prototype.baseLayout = function (n) {
    const Hb = this.Hb;
    // Round 27's ladder: strips at least 124 apart, so a fact's bubble fits the 56 px between two of them.
    const pmin = this.bigPicture ? 124 : P_MIN, pmax = this.bigPicture ? 156 : P_MAX;
    const p = n ? clamp((Hb - PAD_B - PAD_T) / n, pmin, pmax) : pmin;
    let H = PAD_B + n * p + PAD_T, o = 0;
    if (H < Hb) { o = (Hb - H) / 2; H = Hb; }
    const ty = [], gy = [];
    for (let i = 0; i <= n; i++) { gy.push(o + PAD_B + i * p); if (i < n) ty.push(o + PAD_B + (i + 0.5) * p); }
    return { p, H, ty, gy };
  };

  // The whole path fits on the board even with a space opened in it.
  App.prototype.zipFits = function () {
    const b = this.base, z = Math.max(0, (ROOM - b.p) / 2);
    return b.H <= this.Hb && b.gy[0] - z - 34 >= 0 && b.gy[b.gy.length - 1] + z + 34 <= this.Hb;
  };

  /* The path gathered to fit the screen, opened at space j, in board terms (0 is
   * the bottom of the board). Tiles beside the space keep their gap; further ones
   * close up, like a dock, and each still shows its number: tiles on the same side
   * stay far enough apart to read, and opposite ones can pass each other. */
  App.prototype.gather = function (j) {
    const line = this.g.line, n = line.length, Hb = this.Hb;
    const padB = 30, padT = 34, avail = Hb - padB - padT, near = 74;
    const yf = padB + 8 + (n ? j / n : 0) * (avail - 16);
    const ty = new Array(n);
    const sum = (list) => list.reduce((a, b) => a + b, 0);
    const run = (ids, room) => {
      if (ids.length <= 1) return [];
      const floors = [], want = [];
      for (let k = 0; k < ids.length - 1; k++) {
        const fl = this.bigPicture ? 30 : line[ids[k]].side === line[ids[k + 1]].side ? 36 : 18; // Round 27's ladder: slim pills 30 apart
        floors.push(fl);
        want.push(Math.max(fl, 84 - k * 20));
      }
      const total = sum(want), least = sum(floors);
      if (total <= room) return want;
      if (least >= room) return floors.map((x) => (x * Math.max(0, room)) / least);
      const k = (room - least) / (total - least);
      return want.map((w, i) => floors[i] + (w - floors[i]) * k);
    };
    const ups = [], dns = [];
    for (let i = j; i < n; i++) ups.push(i);
    for (let i = j - 1; i >= 0; i--) dns.push(i);
    const upGaps = run(ups, Hb - padT - 34 - (yf + near));
    let y = yf + near;
    ups.forEach((i, k) => { ty[i] = y; y += upGaps[k] || 0; });
    const dnGaps = run(dns, yf - near - padB - 34);
    y = yf - near;
    dns.forEach((i, k) => { ty[i] = y; y -= dnGaps[k] || 0; });
    return { ty, yf };
  };

  // Which ends of the path are scrolled out of view: the path fades there, under the signs.
  App.prototype.boardEdges = function () {
    const b = this.board;
    if (!b) return;
    // The ends of the road have room above and below their last tiles: fade only when a tile is really out of view.
    const top = String(b.scrollTop < 70), end = String(b.scrollTop + b.clientHeight > b.scrollHeight - 70);
    if (b.dataset.top !== top) b.dataset.top = top;
    if (b.dataset.end !== end) b.dataset.end = end;
  };
  App.prototype.layoutBoard = function (animate) {
    if (!this.track || !this.g) return;
    const board = this.board;
    this.W = Math.max(280, board.clientWidth || 390);
    this.Hb = Math.max(320, board.clientHeight || 600);
    const W = this.W, band = W >= 360 ? 20 : 13;
    // A computer's wider board gets wider tiles (and bigger words, in the CSS).
    this.tileW = clamp(Math.floor((W - 24 - band * 2) / 2), 126, W >= 600 ? 216 : 172);
    this.off = Math.min(W * 0.25, (W - this.tileW) / 2 - 12);
    // Big Picture (Round 27): the path is a ladder, one column of full-width strips, as on his picked canvas.
    if (this.bigPicture) { this.tileW = Math.min(W - 28, 560); this.off = 0; }
    if (this.board) this.board.style.setProperty("--ru-slot-w", (this.tileW + 6) + "px");
    const base = this.base = this.baseLayout(this.g.line.length);
    if (base.H !== this.trackH) {
      this.track.style.height = base.H + "px";
      // Everything is placed from the bottom, so growing keeps your view by
      // moving the scroll with it.
      if (this.trackH) board.scrollTop += base.H - this.trackH;
      this.trackH = base.H;
    }
    this.drawScenery();
    this.syncLine();
    this.targets();
    if (!animate || this.reduce) this.snap();
    this.render();
    this.kick();
    this.boardEdges();
  };

  // Hills along the bottom, two clouds at the top, the flag at the finish.
  App.prototype.drawScenery = function () {
    const W = this.W, H = this.trackH, key = W + "x" + H;
    if (this.drawnFor === key) return;
    this.drawnFor = key;
    const g = this.scenery;
    g.setAttribute("width", W); g.setAttribute("height", H); g.setAttribute("viewBox", "0 0 " + W + " " + H);
    this.road.setAttribute("width", W); this.road.setAttribute("height", H); this.road.setAttribute("viewBox", "0 0 " + W + " " + H);
    g.replaceChildren();
    const add = (tag, attrs) => g.appendChild(s(tag, attrs));
    add("path", { class: "hill1", d: "M-20 " + (H - 30) + "C" + W * 0.15 + " " + (H - 78) + " " + W * 0.34 + " " + (H - 70) + " " + W * 0.5 + " " + (H - 44) +
      "C" + W * 0.68 + " " + (H - 80) + " " + W * 0.86 + " " + (H - 74) + " " + (W + 20) + " " + (H - 38) + "V" + (H + 4) + "H-20Z" });
    add("path", { class: "hill2", d: "M-20 " + (H - 10) + "C" + W * 0.2 + " " + (H - 44) + " " + W * 0.42 + " " + (H - 38) + " " + W * 0.6 + " " + (H - 18) +
      "C" + W * 0.76 + " " + (H - 40) + " " + W * 0.9 + " " + (H - 38) + " " + (W + 20) + " " + (H - 16) + "V" + (H + 4) + "H-20Z" });
    const cloud = (cx, cy, k) => add("path", { class: "cloud", d:
      "M" + (cx - 24 * k) + " " + (cy + 8 * k) + "a" + 10 * k + " " + 10 * k + " 0 0 1 4-18a" + 13 * k + " " + 13 * k + " 0 0 1 24-6a" + 11 * k + " " + 11 * k + " 0 0 1 20 6a" + 9 * k + " " + 9 * k + " 0 0 1 0 18z" });
    cloud(W * 0.16, 48, 1);
    cloud(W * 0.84, 66, 0.8);
    const fx = W / 2, fy = FLAG_Y, f = this.flag;
    f.replaceChildren(
      s("rect", { class: "podium", x: fx - 22, y: fy - 2, width: 44, height: 15, rx: 4 }),
      s("path", { class: "pole", d: "M" + fx + " " + (fy - 2) + "V" + (fy - 34) }),
      s("path", { class: "pennant", d: "M" + fx + " " + (fy - 34) + "h24l-6 7 6 7h-24z" }));
  };

  // Tiles keep their element across moves, so they glide; gaps are rebuilt.
  App.prototype.syncLine = function () {
    const g = this.g, line = g.line, keep = new Set();
    line.forEach((entry, i) => {
      keep.add(entry.card.id);
      let it = this.items.get(entry.card.id);
      if (!it) {
        const el = this.makeTile(entry);
        const name = ["tree", "pine", "flower"][E.hash(entry.card.id + ":scene") % 5];
        let deco = null;
        if (name) {
          deco = s("svg", { class: "ru-deco", viewBox: "0 0 46 44", width: 46, height: 44, "aria-hidden": "true" });
          DECO[name].forEach(([tag, a]) => deco.appendChild(s(tag, a)));
          this.track.insertBefore(deco, this.road.nextSibling);
        }
        this.track.append(el);
        it = { el, e: entry, deco, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, fresh: true, free: 0, jig: E.hash(entry.card.id) % 10 };
        this.items.set(entry.card.id, it);
      }
      it.e = entry;
      it.el.dataset.index = String(i);
      it.el.style.width = this.tileW + "px";
      fitText(it.el.querySelector(".v"), MIN_VALUE_PX);
      if (entry.card.label.length > 15) fitName(it.el.querySelector(".l"), MIN_LABEL_PX);
    });
    for (const [id, it] of this.items) if (!keep.has(id)) { it.el.remove(); if (it.deco) it.deco.remove(); this.items.delete(id); }
    this.colourAll();
    const count = g.over ? 0 : line.length + 1;
    if (this.gaps.length !== count) {
      this.gaps.forEach((gp) => gp.el.remove());
      this.gaps = [];
      const first = this.track.querySelector(".ru-tile");
      for (let j = 0; j < count; j++) {
        const el = h("button", { class: "ru-gap", type: "button", "data-space": String(j), "aria-label": this.spaceName(j), onclick: () => this.tapGap(j) },
          h("span", { class: "dot", "aria-hidden": "true", text: "+" }));
        // Pointing at a + (or tabbing to it) lights up the two tiles it sits between.
        const show = (on) => { if (this.phase !== "idle") return; const line = this.g.line; [line[j - 1], line[j]].forEach((e) => { const it = e && this.items.get(e.card.id); if (it) it.el.classList.toggle("near", on); }); };
        el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(true); });
        el.addEventListener("pointerleave", () => show(false));
        el.addEventListener("focus", () => show(true));
        el.addEventListener("blur", () => show(false));
        this.track.insertBefore(el, first);
        this.gaps.push({ el, j });
      }
    } else this.gaps.forEach((gp) => gp.el.setAttribute("aria-label", this.spaceName(gp.j)));
  };

  // Colour means height: the path warms as it climbs. Coral is kept for wrong.
  App.prototype.colourAll = function () {
    if (!this.ramp) {
      const raw = getComputedStyle(this.el).getPropertyValue("--ru-ramp");
      const list = (raw.match(/#[0-9a-fA-F]{6}/g) || RAMP).map(hex);
      this.ramp = list.length >= 2 ? list : RAMP.map(hex);
    }
    const line = this.g.line, n = line.length, r = this.ramp;
    line.forEach((entry, i) => {
      const it = this.items.get(entry.card.id);
      if (!it) return;
      if (!entry.correct) { it.el.style.backgroundColor = ""; it.el.dataset.c = "coral"; return; }
      const t = (n > 1 ? i / (n - 1) : 0.5) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(t)), f = t - k;
      it.el.dataset.c = "ramp";
      // Big Picture (Round 27): the tile's photo or its category's colour; the old warm ramp only where no stylesheet says otherwise.
      it.el.style.backgroundColor = this.bigPicture ? "" : "rgb(" + r[k].map((c, q) => Math.round(c + (r[k + 1][q] - c) * f)).join(",") + ")";
    });
  };

  App.prototype.spaceName = function (j) {
    const line = this.g.line;
    if (!line.length) return tx("Place it");
    if (j === 0) return tx("Place below {x}", { x: line[0].card.label });
    if (j === line.length) return tx("Place above {x}", { x: line[line.length - 1].card.label });
    return tx("Place between {a} and {b}", { a: line[j - 1].card.label, b: line[j].card.label });
  };

  App.prototype.makeTile = function (entry) {
    // Big Picture (Round 27): a strip of the thing's photo (or its category's colour), its name, its number in poster figures.
    const img = this.pic(entry.card, this.deck.id, "ru-tpic");
    const el = h("button", { class: "ru-tile " + (img ? "has-pic" : "no-pic"), type: "button", "data-id": entry.card.id, "data-c": entry.correct ? "ramp" : "coral", style: this.picStyle(entry.card, this.deck.id) },
      img, h("span", { class: "ru-tshade", "aria-hidden": "true" }),
      h("span", { class: "v", text: E.format(entry.card.value, this.deck.format) }),
      h("span", { class: "l", text: entry.card.label }));
    el.setAttribute("aria-label", entry.card.label + ", " + E.format(entry.card.value, this.deck.format) + (entry.correct ? "" : ", " + tx("placed wrong")) + ". " + tx("Show details"));
    el.addEventListener("click", () => { if (this.phase === "idle" || this.g.over) this.showDetail(entry); });
    return el;
  };

  /* Where every tile wants to be right now, depending on what's happening:
   * at rest; with a space opened for the tile in your hand; or, on a drag when
   * the path is too long for the board, gathered so the whole path is on screen. */
  App.prototype.targets = function () {
    const g = this.g, line = g.line, n = line.length, base = this.base;
    const choosing = this.phase === "drag" || this.phase === "keys";
    const j = this.focus;
    let ty = base.ty, focusY = null, gathered = false;
    if (choosing) {
      if (this.phase === "drag" && !this.zipFits()) {
        const f = this.gather(j === null ? 0 : j);
        // from board terms to the track's: the board's bottom sits this far up it
        const bb = this.trackH - this.Hb - this.board.scrollTop;
        ty = f.ty.map((y) => y + bb);
        gathered = true;
        if (j !== null) focusY = f.yf + bb;
      } else if (j !== null) {
        // "Pick up and part" (his pick, 8 Nov 2026): the road opens a clear gap where it'll land.
        const z = this.phase === "drag" ? Math.max(44, (ROOM - base.p) / 2 + 44) : Math.max(0, (ROOM - base.p) / 2);
        ty = base.ty.map((y, i) => y + (i >= j ? z : -z));
        focusY = base.gy[j];
      }
    }
    this.gathered = gathered;
    this.slotY = this.phase === "drag" && focusY !== null ? focusY : null;
    // How far the tile may ride above or below the open slot without covering its neighbours.
    if (this.slotY !== null) {
      const up = j < n ? ty[j] - TILE_H - 4 - focusY : Infinity, down = j > 0 ? focusY - ty[j - 1] - TILE_H - 4 : Infinity;
      this.slotRoom = [Math.max(0, up), Math.max(0, down)];
    }
    this.windT = gathered ? 0 : 1;
    const cx = this.W / 2;
    line.forEach((entry, i) => {
      const it = this.items.get(entry.card.id);
      if (!it) return;
      it.tx = cx + (entry.side === "left" ? -this.off : this.off);
      it.ty = ty[i];
      if (it.fresh) { it.x = it.tx; it.y = it.ty; it.fresh = false; }
      const near = choosing && j !== null && (i === j || i === j - 1);
      it.el.classList.toggle("near", near);
      it.el.classList.toggle("far", choosing && !near);
      // On Round 27's ladder every strip shares one column: squeezed to fit, the lower strip lies on top, so each one's top
      // (its name and number, moved up there) stays in view; no strip is lifted over another.
      it.el.style.zIndex = this.bigPicture ? (gathered ? 2 + Math.min(40, n - i) : near ? 28 : "") : near ? 28 : gathered ? 2 + Math.min(20, n - i) : "";
    });
    this.gaps.forEach((gp) => {
      gp.el.classList.toggle("here", choosing && gp.j === j);
    });
    this.board.toggleAttribute("data-drag", choosing);
    this.board.toggleAttribute("data-zip", gathered);
    if (this.hold && this.phase !== "busy") {
      // Keys still move the tile onto the road; a finger or mouse keeps it in hand.
      if (focusY !== null && this.phase === "keys") { this.hold.tx = this.bx + cx; this.hold.rungY = focusY; this.hold.onRung = true; }
      else { this.hold.onRung = false; this.hold.rungY = null; }
    }
  };

  App.prototype.snap = function () {
    for (const it of this.items.values()) { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; }
    this.wind = this.windT;
    if (this.hold) {
      if (this.hold.rungY !== null && this.hold.rungY !== undefined) this.hold.ty = this.gameY(this.hold.rungY);
      this.hold.x = this.hold.tx; this.hold.y = this.hold.ty; this.hold.vx = this.hold.vy = 0; this.hold.w = this.tileW + 6; this.hold.vw = 0;
    }
  };

  // From a height on the track to a position in the game box.
  App.prototype.gameY = function (y) { return this.by + this.trackH - y - this.board.scrollTop; };

  // ---- the loop: one small spring for everything that moves ------------------------

  App.prototype.stopLoop = function () { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; };
  App.prototype.kick = function () {
    if (this.raf) return;
    let last = 0;
    const go = (now) => {
      this.raf = 0;
      if (!this.track || !this.g) return;
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      const moving = this.step(dt);
      if (moving || this.phase === "drag" || this.phase === "keys") this.raf = requestAnimationFrame(go);
    };
    this.raf = requestAnimationFrame(go);
  };

  App.prototype.step = function (dt) {
    let moving = false;
    for (const it of this.items.values()) {
      const k = it.free || 420, c = it.free ? 2 * Math.sqrt(it.free) * 0.9 : 34;
      if (this.reduce) { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; continue; }
      [it.y, it.vy] = spring(it.y, it.vy, it.ty, k, c, dt);
      [it.x, it.vx] = spring(it.x, it.vx, it.tx, k, c, dt);
      if (Math.abs(it.y - it.ty) > 0.2 || Math.abs(it.x - it.tx) > 0.2 || Math.abs(it.vy) > 2 || Math.abs(it.vx) > 2) moving = true;
      else { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; }
    }
    if (Math.abs(this.wind - this.windT) > 0.004) { this.wind += (this.windT - this.wind) * Math.min(1, dt * 12); moving = true; } else this.wind = this.windT;
    const p = this.hold;
    if (p) {
      if (p.onRung && p.rungY !== null && p.rungY !== undefined) p.ty = this.gameY(p.rungY);
      else if (this.phase === "drag" && this.slotY !== null && this.slotY !== undefined && p.fy !== undefined) {
        // Over an open slot the tile still rides the finger, held inside the gap so it never covers
        // the two tiles it's being compared with, and never leaves the board.
        const sy = this.gameY(this.slotY), room = this.slotRoom || [0, 0];
        p.ty = clamp(clamp(p.fy, sy - room[0], sy + room[1]), this.by + TILE_H / 2 + 2, this.by + this.Hb - TILE_H / 2 - 2);
      }
      const k = p.onRung ? 900 : 1400, c = p.onRung ? 52 : 70, tw = this.tileW + 6;
      if (this.reduce) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; p.w = tw; }
      else {
        [p.y, p.vy] = spring(p.y, p.vy, p.ty, k, c, dt);
        // While it is still wider than a road tile it stays wholly on screen.
        const half = (p.w || tw) * 0.53, gw = this.gameW || this.game.clientWidth; // 0.53: half of it, lifted 6%
        [p.x, p.vx] = spring(p.x, p.vx, p.w > tw ? clamp(p.tx, half + 6, gw - half - 6) : p.tx, k, c, dt);
        // Still over the tray it is the tray's tile; with a space open it is a road tile, so it
        // never covers the two tiles beside the gap.
        const wt = this.phase === "drag" && this.focus === null && !p.onRung ? p.w0 : tw;
        if (p.w !== wt) { [p.w, p.vw] = spring(p.w, p.vw, wt, 900, 56, dt); if (Math.abs(p.w - wt) < 0.5) { p.w = wt; p.vw = 0; } else moving = true; }
        if (Math.abs(p.y - p.ty) > 0.2 || Math.abs(p.x - p.tx) > 0.2) moving = true;
      }
    }
    this.render();
    return moving;
  };

  App.prototype.render = function () {
    const tw = this.tileW, W = this.W;
    for (const it of this.items.values()) {
      // Whole pixels: a tile resting on a half pixel looks soft on an ordinary monitor.
      it.el.style.transform = "translate3d(" + Math.round(it.x - tw / 2) + "px," + Math.round(-(it.y - TILE_H / 2)) + "px,0)";
      if (it.deco) {
        const cx = it.e.side === "left" ? W - 36 - it.jig : 36 + it.jig;
        it.deco.style.transform = "translate3d(" + (cx - 23) + "px," + Math.round(-(it.y - 24)) + "px,0)";
      }
    }
    const line = this.g.line, n = line.length, p = this.base.p;
    const yOf = (i) => { const it = this.items.get(line[i].card.id); return it ? it.y : 0; };
    const gapAt = (j) => (!n ? this.base.gy[0] : j === 0 ? yOf(0) - p / 2 : j === n ? yOf(n - 1) + p / 2 : (yOf(j - 1) + yOf(j)) / 2);
    this.gaps.forEach((gp) => { gp.el.style.transform = "translate3d(0," + Math.round(-(gapAt(gp.j) - GAP_H / 2)) + "px,0)"; });
    // The road: through every space and tile, then on to the flag. It straightens
    // as the path gathers, because tiles that close are too tight to wind between.
    const H = this.trackH, cx = W / 2, w = this.wind;
    const pts = [{ x: cx, y: H + 20 }];
    for (let j = 0; j <= n; j++) {
      pts.push({ x: cx, y: H - gapAt(j) });
      if (j < n) { const it = this.items.get(line[j].card.id); pts.push({ x: cx + ((it ? it.x : cx) - cx) * w, y: H - yOf(j) }); }
    }
    pts.push({ x: cx, y: FLAG_Y });
    let d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], m = ((a.y + b.y) / 2).toFixed(1);
      d += "C" + a.x.toFixed(1) + " " + m + " " + b.x.toFixed(1) + " " + m + " " + b.x.toFixed(1) + " " + b.y.toFixed(1);
    }
    this.roadR.setAttribute("d", d);
    this.roadD.setAttribute("d", d);
    const q = this.hold;
    if (q && this.holdEl) {
      const tilt = this.reduce || q.still ? 0 : clamp(q.vx * 0.012, -9, 9) + clamp(q.vy * 0.003, -2.5, 2.5);
      // In hand it's a little bigger; once it turns over it's tile-sized again.
      const lift = this.holdEl.classList.contains("open") ? 1 : 1.06, qw = q.w || tw + 6;
      if (q.drawnW !== Math.round(qw)) { q.drawnW = Math.round(qw); this.holdEl.style.width = q.drawnW + "px"; }
      this.holdEl.style.transform = "translate3d(" + Math.round(q.x - qw / 2) + "px," + Math.round(q.y - TILE_H / 2) + "px,0) rotate(" + tilt.toFixed(2) + "deg) scale(" + lift + ")";
    }
    if (this.badge) this.positionBadge();
  };

  // ---- the first game teaches itself ---------------------------------------------

  /* His note, 11 Nov 2026: "instead of question mark in game, make it a short and easy to follow tutorial that does not
   * hinder the gameplay experience and does not make the user lose focus or run away". So nothing to read first and
   * nothing to close: on a first Classic game a finger pulls the tile up while one line says how, until the first move;
   * the first wrong tile says it cost a heart; Rush's rules sit under its question until the first tap (its clock waits
   * for that tap). Each shows once. Playing is the way out; the rules stay in the gear. */
  App.prototype.coachDue = function (k) { return this.st.get("coach:" + k, false) !== true; };
  App.prototype.coachSeen = function (k) { this.st.set("coach:" + k, true); };
  // Someone who played before this arrived already knows Classic; Rush is new for everyone who hasn't played it.
  App.prototype.coachInit = function () {
    if (this.st.get("coach:init", false)) return;
    if ((this.st.get("stats", {}).games || 0) > 0) { this.coachSeen("classic"); this.coachSeen("heart"); }
    if (this.st.keys("rush2:best:").length) this.coachSeen("rush");
    this.st.set("coach:init", true);
  };
  App.prototype.coachOff = function () { const c = this.game && this.game.querySelector(".ru-coach"); if (c) { c.dispatchEvent(new Event("ru-gone")); c.classList.add("out"); setTimeout(() => c.remove(), 260); } };
  // A line where the eyes already are: just above the tile in your hand.
  App.prototype.coachLine = function (words, finger, ms) {
    if (!this.game || !this.tray) return null;
    this.game.querySelectorAll(".ru-coach").forEach((n) => n.remove());
    const g = this.game.getBoundingClientRect(), t = this.tray.getBoundingClientRect(), hd = this.hand ? this.hand.getBoundingClientRect() : t;
    // On a phone the tile waits at the bottom: the line sits above it. On a computer it waits at the top, beside the
    // path: the line goes under it.
    const below = t.top - g.top < 160;
    const at = below ? "left:" + Math.round(hd.left - g.left + hd.width / 2) + "px;top:" + Math.round(hd.bottom - g.top + 14) + "px;max-width:" + Math.round(Math.max(220, hd.width)) + "px"
      : "left:" + Math.round(t.left - g.left + t.width / 2) + "px;top:" + Math.round(t.top - g.top) + "px";
    const box = h("div", { class: "ru-coach", "aria-hidden": "true" }, h("p", { class: "say" + (below ? " below" : ""), style: at }, words),
      finger ? h("span", { class: "finger", style: "left:" + Math.round(t.left - g.left + t.width / 2) + "px;top:" + Math.round(t.top - g.top + t.height / 2) + "px" }) : null);
    this.game.append(box);
    if (ms) setTimeout(() => { if (box.isConnected) { box.classList.add("out"); setTimeout(() => box.remove(), 260); } }, ms);
    return box;
  };
  /* A first game's first tile (his note, 13 Nov 2026): "until a user clicks plus or drags and drops the first tile, a subtle
   * animation where a hand is dragging the tile upwards ... subtle yet elegant and polished". No words. A hand presses the
   * tile and carries a faint copy of it to the nearest +, lets go, fades, and starts again; aimed afresh each time, so a
   * scrolled board or a turned phone still points true. A touch pauses it for a moment instead of ending it (before,
   * any touch anywhere, even a scroll, took the hint away for good); the first move ends it, once per device. */
  const HAND = "M16 4a4 4 0 0 1 8 0v18l2-1a4 4 0 0 1 5 2l1 2 2-1a4 4 0 0 1 5 3v12c0 7-5 12-12 12h-4c-5 0-8-2-11-6L5 33a4 4 0 0 1 6-5l5 5z";
  App.prototype.coachClassic = function () {
    if (!this.coachDue("classic") || !this.g || !this.g.hand) return;
    const game = this.game;
    const aim = (box) => {
      if (!this.hand || !box.isConnected) return false;
      const g = game.getBoundingClientRect(), t = this.hand.getBoundingClientRect(), w = this.wrap ? this.wrap.getBoundingClientRect() : g;
      const gaps = [...game.querySelectorAll(".ru-gap")].map((x) => x.getBoundingClientRect()).filter((r) => r.width && r.top >= w.top - 2 && r.bottom <= w.bottom + 2);
      if (!gaps.length) return false;
      const hx = t.left + t.width / 2, hy = t.top + t.height / 2;
      const to = gaps.sort((p, q) => Math.hypot(p.left + p.width / 2 - hx, p.top + p.height / 2 - hy) - Math.hypot(q.left + q.width / 2 - hx, q.top + q.height / 2 - hy))[0];
      box.style.setProperty("--x", Math.round(hx - g.left) + "px"); box.style.setProperty("--y", Math.round(hy - g.top) + "px");
      box.style.setProperty("--dx", Math.round(to.left + to.width / 2 - hx) + "px"); box.style.setProperty("--dy", Math.round(to.top + to.height / 2 - hy) + "px");
      box.style.setProperty("--tw", Math.round(Math.min(t.width, 220)) + "px"); box.style.setProperty("--th", Math.round(t.height) + "px");
      const ghost = box.querySelector(".ghost");
      if (ghost) ghost.textContent = this.hand.querySelector(".ru-hand-name") ? this.hand.querySelector(".ru-hand-name").textContent : "";
      return true;
    };
    // Once the tile has landed in the tray (it slides in), so the hand measures from where it rests.
    setTimeout(() => {
      if (!this.g || !this.g.hand || this.moves.length || this.el.dataset.state !== "ready" || game !== this.game || game.querySelector(".ru-coachhand")) return;
      game.querySelectorAll(".ru-coach").forEach((n) => n.remove());
      const hand = s("svg", { class: "hand", viewBox: "0 0 44 52", "aria-hidden": "true" });
      hand.innerHTML = '<path d="' + HAND + '"/>';
      const box = h("div", { class: "ru-coach ru-coachhand", "aria-hidden": "true" }, h("div", { class: "ghost" }), hand);
      game.append(box);
      if (!aim(box)) { box.remove(); return; }
      // Each loop aims again; a touch pauses it, and it comes back after a few quiet seconds if nothing was placed.
      hand.addEventListener("animationiteration", () => aim(box));
      let quiet = 0;
      const pause = () => { box.classList.add("paused"); clearTimeout(quiet); quiet = setTimeout(() => { if (box.isConnected && !this.moves.length) { aim(box); box.classList.remove("paused"); } }, 3200); };
      game.addEventListener("pointerdown", pause, { capture: true });
      box.addEventListener("ru-gone", () => { game.removeEventListener("pointerdown", pause, { capture: true }); clearTimeout(quiet); });
    }, this.reduce ? 60 : 650);
  };

  // ---- the tile in your hand -----------------------------------------------------

  App.prototype.renderHand = function (arrive) {
    const card = this.g.hand;
    this.tray.replaceChildren();
    this.hand = null;
    if (!card) return;
    const notes = this.st.get("notes", {}), missed = this.mode !== "practice" && notes[card.id] && !notes[card.id].ok;
    const hand = h("div", { class: "ru-hand" + (arrive ? " arrive" : "") + (this.picsOn() && card.pic ? " has-pic" : " no-pic"), style: this.picStyle(card, this.deck && this.deck.id), tabindex: "0", role: "button", "data-id": card.id,
      "aria-label": tx("Next tile: {x}", { x: card.label }) + ", " + (card.detail ? card.detail + ", " : "") + (missed ? tx("you missed this one before") + ", " : "") + tx("drag it onto the path, or use the arrow keys and Enter") },
      missed ? h("span", { class: "ru-tag", text: tx("Missed before") }) : null,
      this.pic(card, this.deck && this.deck.id), h("span", { class: "ru-tshade", "aria-hidden": "true" }),
      h("div", { class: "ru-hand-text" }, h("div", { class: "ru-hand-name", text: card.label }), card.detail ? h("div", { class: "ru-hand-detail", text: card.detail }) : null),
      h("span", { class: "ru-q", text: "?" }));
    this.tray.append(h("div", { class: "ru-tray-title", text: tx("Next tile") }), h("div", { class: "ru-tray-row" }, hand));
    this.hand = hand;
    const nm = hand.querySelector(".ru-hand-name");
    if (nm) { fitName(nm, MIN_HAND_PX); if (nm.getBoundingClientRect().height > parseFloat(getComputedStyle(nm).fontSize) * 1.5) nm.parentElement.dataset.two = ""; }
    hand.addEventListener("keydown", (e) => this.handKeys(e));
    this.updateStatus();
    if (!this.moves.length) this.coachClassic(); // a first game's first tile: show how (once)
  };


  /* After a tile lands: how it compares with the tile beside it, worked out from
   * the numbers, and its fact if it has one. It goes when you pick up the next tile. */
  // How Classic asks about a category ("Which is taller?"). English has it in SAY; another language in its file.
  function sayLines(id) {
    const own = I.say(id);
    return { q: own ? own.q : (SAY[id] || {}).q };
  }
  /* The fact sits in a white bubble beside the tile you just placed (his pick, 8 Nov
   * 2026): your eyes are already there. It goes when you pick up the next tile, or
   * after a while. Taps pass through it. */
  App.prototype.showFact = function (entry, i, correct) {
    this.dismissFact();
    if (this.st.get("facts", true) === false) { this.say(correct ? tx("Correct") : tx("Wrong")); return; } // his setting: tiles only
    const card = entry.card;
    // Only what the board doesn't already show (11 Nov 2026, his words: "I have eyes"): the tile's fact, and in Rush
    // the seconds a tile just won or cost. No "too high", no "3 times the streams of".
    const extra = this.bubbleExtra ? this.bubbleExtra(correct) : null;
    // Rush is against the clock: no long reading there.
    const text = card.fact || "";
    if (!text && !extra) return;
    const fact = text ? h("span", { class: "fa", text: text }) : null;
    const el = h("div", { class: "ru-bubble", "data-for": card.id, "data-ok": String(!!correct), role: "status", "aria-label": [extra, text].filter(Boolean).join(". ") },
      extra ? h("span", { class: "chip", text: extra }) : null, fact);
    this.badge = el;
    this.track.append(el);
    this.positionBadge();
    // Too tall for the room beside the tile: the fact goes (it's in the tile's details).
    if (fact && el.offsetHeight > this.bubbleRoom()) {
      if (!extra) { el.remove(); this.badge = null; return; }
      fact.remove(); this.positionBadge();
    }
    clearTimeout(this.factTimer);
    this.factTimer = setTimeout(() => this.dismissFact(), text ? 11000 : 5000);
  };
  App.prototype.dismissFact = function () {
    clearTimeout(this.factTimer);
    if (this.badge) { const b = this.badge; this.badge = null; b.classList.add("out"); setTimeout(() => b.remove(), this.reduce ? 0 : 180); }
  };
  // How tall a bubble may be: the gap between the nearest tiles on its side of the road.
  App.prototype.bubbleRoom = function () {
    const b = this.badge, it = b && this.items.get(b.dataset.for);
    if (!it) return 120;
    if (this.bigPicture) return Math.max(40, (this.base ? this.base.p : 124) - TILE_H - 5); // the gap to the next strip, less 3 px each side
    const left = it.tx < this.W / 2;
    let up = Infinity, down = Infinity;
    this.items.forEach((o) => {
      if (o === it || (o.tx < this.W / 2) === left) return;
      const d = o.ty - it.ty;
      if (d > 0) up = Math.min(up, d - TILE_H / 2); else down = Math.min(down, -d - TILE_H / 2);
    });
    return Math.max(56, 2 * Math.min(up, down, 110) - 10);
  };

  // Lifts a tile-sized copy out of the tray; the card stays behind, faded, so its
  // words can still be read, and it's where you bring the tile back to.
  App.prototype.lift = function (phase, touch) {
    if (this.onLift) this.onLift();
    const gr = this.game.getBoundingClientRect(), br = this.board.getBoundingClientRect(), hr = this.hand.getBoundingClientRect();
    this.bx = br.left - gr.left;
    this.by = br.top - gr.top;
    this.gameW = this.game.clientWidth;
    this.hand.classList.remove("arrive");
    this.hand.classList.add("lifted");
    this.dismissFact();
    const hp = this.pic(this.g.hand, this.deck && this.deck.id, "ru-tpic");
    const el = h("div", { class: "ru-hold " + (hp ? "has-pic" : "no-pic"), "aria-hidden": "true", style: this.picStyle(this.g.hand, this.deck && this.deck.id) }, hp, h("span", { class: "ru-tshade" }), h("span", { class: "v", text: "?" }), h("span", { class: "l", text: this.g.hand.label }));
    // A finger picks up the very tile it touched, as wide as it was; it becomes a road tile the
    // moment a space opens for it. (A mouse gets the road tile at once: there's no finger to hide.)
    const w0 = phase === "drag" && touch && !this.reduce ? Math.max(this.tileW + 6, Math.min(hr.width, this.game.clientWidth - 12)) : this.tileW + 6;
    el.style.width = w0 + "px";
    this.game.append(el);
    if (this.g.hand.label.length > 15) fitName(el.querySelector(".l"), MIN_LABEL_PX);
    this.holdEl = el;
    const x = hr.left - gr.left + hr.width / 2, y = hr.top - gr.top + hr.height / 2;
    this.hold = { x, y, vx: 0, vy: 0, tx: x, ty: y, onRung: false, rungY: null, w: w0, vw: 0, w0: w0 };
    if (phase === "drag") { buzz(8); this.tone(520, 70, 0.03, "sine", 700); }
    this.phase = phase;
    this.focus = null;
    this.el.dataset.focus = "";
    this.targets();
    this.render();
    this.kick();
  };

  App.prototype.setFocus = function (j, announce) {
    if (j === this.focus) return;
    this.focus = j;
    this.el.dataset.focus = j === null ? "" : String(j);
    if (j !== null) this.tick();
    this.targets();
    if (announce && j !== null) {
      this.say(this.spaceName(j));
      this.centre(this.base.gy[j], true);
    }
    this.kick();
  };

  // Brings a height on the track to the middle of the board.
  App.prototype.centre = function (y, smooth) {
    const top = Math.max(0, this.trackH - y - this.Hb / 2);
    this.board.scrollTo({ top: top, behavior: smooth && !this.reduce ? "smooth" : "auto" });
  };

  /* Dragging ("pick up and part", his pick 8 Nov 2026). The tile you touch lifts as it
   * is and rides just above your finger; once it's over the road, the road opens a gap at
   * the space it will take and the tile becomes a road tile. On a phone the space reaches a little ahead of the
   * finger (REACH), so the whole road is within a thumb's reach. A finger back on the
   * tray puts it back; a tap on the tile (no pull) makes the + spaces bounce once. */
  App.prototype.wireTray = function () {
    let press = null;
    const LIFT = 62; // how far above a finger the tile rides, so the finger doesn't hide it
    const REACH = 0.55; // how much further than the finger a touch drag reaches (see pointRung)
    const pointRung = (p) => {
      const tr = this.tray.getBoundingClientRect(), br = this.board.getBoundingClientRect(), n = this.g.line.length;
      // A finger reaches a little further than it travels: the further above the tray it goes, the
      // further ahead the space it picks, so the top of a long road is in a thumb's reach and the
      // bottom space is still right where the finger leaves the tray. (The tile itself still rides
      // the finger, held inside the open gap.)
      const cy = p.cy - (p.touch ? LIFT + Math.max(0, tr.top - p.cy) * REACH : 0);
      // The tile hangs on the pointer: it is on the path once its edge is over the
      // board, and back with the tray while it is wholly on the tray's side. A finger
      // back over the tray means "not this time", wherever the tile above it is.
      // (Round 27: the held strip is as wide as the ladder and drawn a little larger while lifted: its real edge counts.)
      const half = this.holdEl ? this.holdEl.getBoundingClientRect().width / 2 : (this.tileW + 6) / 2;
      if (tr.left >= br.right - 1 ? p.cx - half > br.right : cy - 34 > br.bottom || (p.touch && p.cy > tr.top + 6)) return null;
      const yb = clamp(br.bottom - cy, 0, this.Hb);
      // Gathered: the road's height maps onto the spaces. For a finger, the bottom space starts
      // where the finger leaves the tray (lower than that, the tile can't go).
      if (!this.zipFits()) {
        const y0 = p.touch && tr.top >= br.bottom - 1 ? clamp(br.bottom - tr.top + LIFT - 6, 38, this.Hb / 3) : 38;
        return clamp((yb - y0) / Math.max(1, this.Hb - 42 - y0), 0, 1) * n;
      }
      return clamp((yb - this.base.gy[0]) / this.base.p, 0, n);
    };
    const follow = (p) => {
      const q = this.hold;
      if (!q) return;
      q.tx = clamp(p.cx - this.game.getBoundingClientRect().left, this.tileW / 2 + 6, this.game.clientWidth - this.tileW / 2 - 6);
      q.ty = q.fy = p.y - (p.touch ? LIFT : 0);
      q.onRung = false;
      q.rungY = null;
    };
    const end = (e, cancelled) => {
      if (!press || (e && e.pointerId !== press.id)) return;
      const was = press;
      press = null;
      if (this.phase !== "drag" || !this.tray.isConnected) return;
      const j = this.focus;
      if (cancelled || j === null) {
        this.putBack();
        // A tap on the tile, not a pull: the spaces you can tap answer with one small bounce.
        if (!cancelled && !was.moved && performance.now() - was.t0 < 400) this.nudgeGaps();
      } else this.place(j);
    };
    const move = (e) => {
      if (!press || e.pointerId !== press.id) return;
      // The button is up but the release never reached the page: that was the drop.
      if (e.pointerType === "mouse" && !(e.buttons & 1)) { end(e, false); return; }
      press.cx = e.clientX; press.cy = e.clientY; press.y = e.clientY - press.top;
      if (Math.abs(press.cx - press.sx) + Math.abs(press.cy - press.sy) > 10) press.moved = true;
      const t = pointRung(press);
      follow(press);
      if (t === null) { this.setFocus(null); this.kick(); return; }
      const cur = this.focus;
      const next = cur === null || Math.abs(t - cur) > 0.62 ? Math.round(t) : cur;
      this.setFocus(clamp(next, 0, this.g.line.length));
      this.kick();
    };
    this.drag = { move, end };
    this.tray.addEventListener("pointerdown", (e) => {
      // A mouse can't press twice without letting go: an old press we never heard end goes first.
      if (press && (e.pointerId === press.id || e.pointerType === "mouse")) end(null, true);
      if (this.phase !== "idle" || !this.hand || e.button > 0) return;
      // In a wide layout the tray is a whole column: only the tile itself lifts.
      if (this.el.clientWidth >= 900 && !this.hand.contains(e.target)) return;
      e.preventDefault();
      const gr = this.game.getBoundingClientRect();
      press = { id: e.pointerId, cx: e.clientX, cy: e.clientY, sx: e.clientX, sy: e.clientY, y: e.clientY - gr.top, touch: e.pointerType !== "mouse", top: gr.top, t0: performance.now(), moved: false };
      try { this.tray.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      this.lift("drag", press.touch);
      follow(press);
    });
  };

  App.prototype.handKeys = function (e) {
    if (this.phase !== "idle" && this.phase !== "keys") return;
    const n = this.g.line.length;
    const up = e.key === "ArrowUp" || e.key === "ArrowRight", down = e.key === "ArrowDown" || e.key === "ArrowLeft";
    if (up || down) {
      e.preventDefault();
      if (this.phase === "idle") this.lift("keys");
      const cur = this.focus;
      this.setFocus(cur === null ? (up ? n : 0) : clamp(cur + (up ? 1 : -1), 0, n), true);
    } else if ((e.key === "Enter" || e.key === " ") && this.phase === "keys" && this.focus !== null) { e.preventDefault(); this.place(this.focus); }
    else if (e.key === "Escape" && this.phase === "keys") { e.preventDefault(); e.stopPropagation(); this.putBack(); }
  };

  App.prototype.putBack = function () {
    const hr = this.hand.getBoundingClientRect(), gr = this.game.getBoundingClientRect();
    if (this.hold) { this.hold.tx = hr.left - gr.left + hr.width / 2; this.hold.ty = hr.top - gr.top + hr.height / 2; this.hold.onRung = false; this.hold.rungY = null; }
    this.focus = null;
    this.el.dataset.focus = "";
    this.phase = "busy";
    this.targets();
    this.kick();
    setTimeout(() => {
      if (this.holdEl) { this.holdEl.remove(); this.holdEl = null; this.hold = null; }
      if (this.hand) this.hand.classList.remove("lifted");
      this.phase = "idle";
      this.finishRelayout();
      if (this.afterPutBack) this.afterPutBack();
    }, this.reduce ? 0 : 180);
    if (this.reduce) { this.snap(); this.render(); }
  };
  App.prototype.nudgeGaps = function () {
    if (this.reduce || !this.gaps) return;
    this.gaps.forEach((gp, k) => {
      const dot = gp.el.querySelector(".dot");
      if (dot && dot.animate) dot.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }],
        { duration: 360, delay: 200 + k * 35, easing: "cubic-bezier(.3,1.6,.6,1)" });
    });
  };
  App.prototype.finishRelayout = function () { if (this.relayout) { this.relayout = false; this.layoutBoard(false); } };

  App.prototype.tapGap = function (j) {
    if (this.phase !== "idle" || !this.g.hand) return;
    this.lift("keys");
    this.setFocus(j);
    this.place(j, true);
  };

  // ---- placing a tile: the reveal ---------------------------------------------------

  function roll(el, from, to, fmt, ms) {
    return new Promise((res) => {
      const t0 = performance.now(), geo = from > 0 && to > 0;
      let finished = false;
      const end = () => { if (!finished) { finished = true; el.textContent = fmt(to); res(); } };
      setTimeout(end, ms + 80); // a hidden page draws no frames; the game must not wait for them
      const go = (now) => {
        if (finished) return;
        const t = clamp((now - t0) / ms, 0, 1), ease = 1 - Math.pow(1 - t, 3);
        if (t >= 1) { end(); return; }
        el.textContent = fmt(geo ? from * Math.pow(to / from, ease) : from + (to - from) * ease);
        requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    });
  }

  App.prototype.place = async function (j, tapped) {
    if (this.phase === "busy" || !this.g || this.g.over || !this.g.hand) return;
    const g = this.g, deck = this.deck, card = g.hand;
    const fmt = (v) => E.format(v, deck.format);
    const lower = g.line[j - 1];
    const holdEl = this.holdEl, hold = this.hold;
    // Rush moves quicker: the clock is running.
    const sp = 1;
    // A tap sends the tile flying there first; a drag already has it in place.
    this.phase = "busy";
    this.el.dataset.state = "busy";
    if (hold) { hold.tx = this.bx + this.W / 2; if (hold.rungY === null || hold.rungY === undefined) hold.rungY = this.base.gy[j]; hold.onRung = true; hold.still = true; }
    this.kick();
    if (!this.reduce) await wait((tapped ? 170 : 70) * sp);
    this.sfx("place");
    buzz(14);
    // It turns over: the number rolls up.
    const res = this.applyMove(j, false);
    if (res.correct) this.albumAdd(deck.id, [card.id]);
    this.rememberSeen();
    if (this.onPlaced) this.onPlaced(res);
    const v = holdEl.querySelector(".v");
    holdEl.classList.add("open");
    v.textContent = fmt(card.value);
    fitText(v, MIN_VALUE_PX);
    if (this.reduce) { /* no rolling */ }
    else {
      const from = lower ? lower.card.value : card.value > 0 ? card.value * 0.3 : card.value - 10;
      await roll(v, from === 0 ? card.value * 0.1 : from, card.value, fmt, 420 * sp);
    }
    holdEl.dataset.verdict = res.correct ? "right" : "wrong";
    if (!res.correct && !this.reduce) { holdEl.classList.add("shake"); await wait(160); } // Round 27 (A5): a shake, then it hops to its place
    if (res.correct) { this.sfx("right"); buzz(18, "success"); }
    else { this.sfx("wrong"); buzz([30, 40, 30], "error"); this.game.dataset.hit = ""; setTimeout(() => { if (this.game) delete this.game.dataset.hit; }, 420); }
    await wait(this.reduce ? 60 : (res.correct ? 200 : 380) * sp);

    // The real tile takes over from the one in your hand, exactly where it is.
    const hx = hold.x - this.bx, hy = hold.y;
    holdEl.remove();
    this.holdEl = null;
    this.hold = null;
    this.focus = null;
    this.el.dataset.focus = "";
    this.layoutBoard(true);
    const entry = g.line[res.finalIndex], it = this.items.get(entry.card.id);
    it.x = hx; it.y = this.trackH - this.board.scrollTop - (hy - this.by); it.vx = it.vy = 0;
    const finalX = it.tx, finalY = it.ty;
    it.el.style.zIndex = 27;
    if (res.correct) { it.el.classList.add("right"); setTimeout(() => it.el.classList.remove("right"), 950); }
    if (this.reduce) { it.x = finalX; it.y = finalY; }
    else if (!res.correct) {
      // A wrong tile climbs the path to where it belongs, one space at a time.
      const hops = Math.abs(res.finalIndex - j);
      it.free = 620;
      for (let k = 1; k < hops; k++) {
        it.tx = this.W / 2;
        it.ty = this.base.gy[res.finalIndex > j ? j + k : j - k];
        this.kick();
        await wait(Math.min(150, 700 / hops) * sp);
      }
      it.tx = finalX; it.ty = finalY;
    }
    it.free = 0;
    this.kick();
    this.render();
    const lost = this.hearts[g.lives];
    if (!res.correct && lost) { lost.dataset.lost = ""; setTimeout(() => delete lost.dataset.lost, 450); }
    this.updateStatus();
    if (res.correct && g.streak > 0 && g.streak % 5 === 0) { this.burst(it, g.streak); this.sfx("run"); }
    if (!g.over) this.showFact(entry, res.finalIndex, res.correct);
    this.say((res.correct ? tx("Correct") : tx("Wrong")) + ". " + entry.card.label + ": " + fmt(entry.card.value) + ". " + this.whereText(res.finalIndex));
    this.centre(finalY, true);
    if (!this.reduce) await wait((res.correct ? 170 : 240) * sp);
    it.el.style.zIndex = "";
    if (this.relayout) { this.relayout = false; this.layoutBoard(false); }
    // Rush's time ran out while this tile was landing.
    if (this.interrupt && this.interrupt()) return;

    // Next tile, or the end.
    if (g.over) {
      await wait(this.reduce ? 100 : 400 * sp);
      this.layoutBoard(false);
      this.phase = "idle";
      if (this.mode === "tour") this.finishStop();
      else if (this.mode === "rush") this.rushRound();
      else this.end();
      return;
    }
    this.renderHand(!this.reduce);
    this.phase = "idle";
    this.el.dataset.state = "ready";
    // Keys carry straight on to the next tile; a finger or mouse needs no focus ring.
    if (!this.pointer && this.hand) this.hand.focus({ preventScroll: true });
  };

  /* Every 5 in a row: confetti from the tile and a "5 in a row!" badge. */
  App.prototype.burst = function (it, n) {
    const left = it.tx, bottom = it.ty;
    // The badge floats above the tile, so it never covers the number just revealed.
    const badge = h("span", { class: "ru-burst", text: tx("{n} in a row!", { n: n }), style: "left:" + left + "px;bottom:" + (bottom + TILE_H / 2 + 6) + "px" });
    this.track.append(badge);
    this.streakEl.classList.add("hot");
    setTimeout(() => { badge.remove(); this.streakEl && this.streakEl.classList.remove("hot"); }, 1700);
    this.say(tx("{n} in a row!", { n: n }));
    if (this.reduce) return;
    const colors = ["coral", "mint", "violet", "sun", "paper"];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.3, dist = 60 + (i % 4) * 18;
      const bit = h("span", { class: "ru-bit", "data-c": colors[i % colors.length], style: "left:" + left + "px;bottom:" + bottom + "px" });
      this.track.append(bit);
      const anim = bit.animate([
        { transform: "translate(-50%,50%) rotate(0deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + Math.cos(a) * dist + "px), calc(50% + " + -Math.sin(a) * dist + "px)) rotate(" + (180 + i * 40) + "deg)", opacity: 0 }],
        { duration: 800 + (i % 3) * 120, easing: "cubic-bezier(.2,.7,.3,1)" });
      anim.onfinish = () => bit.remove();
    }
  };

  // A new best, a perfect day, a won challenge: the whole screen says so.
  /* Round 28's look (his pick: B's game pieces): a verdict as a sticker slapped over the question, gone in about a second
   * ("3 in a row", "New best"). Words only, never instructions; screen readers get the verdict from say() as before. */
  App.prototype.sticker = function (words, kind) {
    const q = this.el.querySelector(".ru-x .ru-x-q, .ru-x .ru-qzq, .ru-x .ru-ffq, .ru-x .ru-spq");
    if (!q) return;
    const r = q.getBoundingClientRect(), R = this.el.getBoundingClientRect();
    const m = h("span", { class: "ru-stk", "data-k": kind || "run", "aria-hidden": "true", style: "left:" + Math.round(r.left - R.left + r.width / 2) + "px;top:" + Math.round(r.top - R.top + Math.min(r.height, 60) / 2) + "px" }, h("span", { text: words }));
    this.el.append(m);
    setTimeout(() => m.remove(), this.reduce ? 900 : 1150);
  };
  App.prototype.celebrate = function () {
    if (this.reduce || !this.el.animate) return;
    const layer = h("div", { class: "ru-confetti", "aria-hidden": "true" }), W = this.el.clientWidth || 390, H = this.el.clientHeight || 800;
    const cols = ["#5B3DF5", "#12B76A", "#FFC83D", "#E5484D", "#1D6FF2", "#FF7A1A", "#FFFFFF"]; // Round 28: the game's own colours, each piece outlined in ink
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * W, drift = (Math.random() - 0.5) * 120, size = 7 + Math.random() * 7;
      const b = h("i", { style: "left:" + x + "px;width:" + size + "px;height:" + size * 0.55 + "px;background:" + cols[i % cols.length] });
      layer.append(b);
      b.animate([{ transform: "translate(0," + (-30 - Math.random() * 120) + "px) rotate(0deg)", opacity: 1 }, { offset: 0.85, opacity: 1 }, { transform: "translate(" + drift + "px," + (H + 40) + "px) rotate(" + (360 + Math.random() * 720) + "deg)", opacity: 0 }], { duration: 1500 + Math.random() * 1300, delay: Math.random() * 280, easing: "cubic-bezier(.25,.6,.4,1)", fill: "both" });
    }
    this.el.append(layer);
    setTimeout(() => layer.remove(), 3200);
  };

  App.prototype.whereText = function (i) {
    const line = this.g.line;
    const below = line[i - 1], above = line[i + 1];
    if (below && above) return tx("It goes between {a} and {b}", { a: below.card.label, b: above.card.label });
    if (below) return tx("It's the highest so far");
    return tx("It's the lowest so far");
  };

  App.prototype.positionBadge = function () {
    const b = this.badge, it = b && this.items.get(b.dataset.for);
    if (!it) return;
    // Big Picture (Round 27): on the ladder there is no other side; the bubble hangs under the strip (over it when the
    // strip is the lowest), pointing at it, so the strip's name and number stay in view.
    if (this.bigPicture) {
      // 8 px from its strip, closer (down to 3) when a two-line fact would otherwise touch the next strip (Round 28).
      const w = Math.min(this.tileW - 36, 460), hh = b.offsetHeight || 60, gap = (this.base ? this.base.p : 124) - TILE_H;
      const o = Math.max(3, Math.min(8, gap - hh - 2)), below = it.y - TILE_H / 2 - hh - o > 0;
      if (b.dataset.side !== (below ? "under" : "over")) { b.dataset.side = below ? "under" : "over"; b.style.width = w + "px"; }
      const x = (this.W - w) / 2, top = below ? it.y - TILE_H / 2 - o : it.y + TILE_H / 2 + o + hh;
      b.style.transform = "translate3d(" + x.toFixed(1) + "px," + (-(top - hh)).toFixed(1) + "px,0)";
      return;
    }
    // On the other side of the road from the tile, pointing at it.
    const tileLeft = it.tx < this.W / 2, w = Math.max(110, Math.floor(this.W / 2 - 26));
    if (b.dataset.side !== (tileLeft ? "right" : "left")) { b.dataset.side = tileLeft ? "right" : "left"; b.style.width = w + "px"; }
    const hh = b.offsetHeight || 60;
    const x = tileLeft ? this.W / 2 + 18 : this.W / 2 - 18 - w;
    const mid = clamp(it.y, hh / 2 + 4, Math.max(hh / 2 + 4, this.trackH - hh / 2 - 4));
    b.style.transform = "translate3d(" + x.toFixed(1) + "px," + (-(mid - hh / 2)).toFixed(1) + "px,0)";
  };

  // ---- the end ---------------------------------------------------------------

  App.prototype.end = function () {
    const g = this.g, deck = this.deck, mode = this.mode, tour = mode === "tour" ? this.tour : null;
    this.el.dataset.state = "over";
    // Nothing is left to place: the tray empties, so no faded tile stays under "Next tile".
    if (this.tray) this.tray.replaceChildren();
    // Round 22: a game with friends goes in History too (a Classic one never did: this returned first). Its room's code lets
    // the end screen add who played and who won (src/friends.js roomToHistory).
    if (this.room && this.roomOver && (tour || (g && deck))) this.histAdd({ m: tour ? "tour" : "classic", d: tour ? "all" : deck.id, l: tour ? tour.level : this.lvl, s: tour ? tour.right : g.score,
      n: tour ? tour.marks.length : g.placements.length, r: tour ? tour.marks.filter(Boolean).length : g.placements.filter((p) => p.correct).length, f: 1, rc: this.room.code,
      mk: tour ? tour.marks.slice() : undefined, tl: tour ? undefined : g.line.map((e) => { const p = g.placements.find((q) => q.id === e.card.id); return [e.card.id, e.start ? 2 : e.correct ? 1 : 0].concat(p && !p.correct ? [Math.abs(p.finalIndex - p.dropIndex)] : []); }) });
    if (this.room && this.roomOver) { this.roomOver({ score: tour ? tour.right : g.score, tiles: tour ? tour.marks.length : g.placements.length, marks: tour ? tour.marks.slice() : g.placements.map((p) => p.correct), board: true }); return; }
    const score = tour ? tour.right : g.score;
    const list = tour ? tour.marks : g.placements.map((p) => p.correct);
    const misses = tour ? tour.misses : this.misses;
    const given = tour ? tour.given : this.challenge;
    // Medals are for classic games: a friend's tiles or a practice round earn none.
    const prev = this.bestAtStart;
    const best = mode === "classic" ? Math.max(prev, g.bestStreak) : g.bestStreak;
    const newBest = mode === "classic" && g.bestStreak > prev && g.bestStreak > 0;
    const medalNow = MEDALS.find(([n]) => best >= n), medalBefore = MEDALS.find(([n]) => prev >= n);
    const newMedal = mode === "classic" && medalNow && (!medalBefore || medalNow[0] > medalBefore[0]) ? medalNow[1] : null;
    if (g && deck) {
      const placed = tour ? null : g.placements;
      this.histAdd({ m: mode === "challenge" || mode === "room" ? "classic" : mode, d: tour ? "all" : deck.id, l: tour ? tour.level : this.lvl, s: score,
        n: tour ? tour.marks.length : placed.length, r: tour ? tour.marks.filter(Boolean).length : placed.filter((p) => p.correct).length,
        of: mode === "daily" ? g.length || this.o.dailyLength : mode === "practice" ? g.length : undefined, day: mode === "daily" ? this.daily.day : undefined,
        b: newBest || (tour && !tour.given && score > tour.startedBest && score > 0) ? 1 : 0, md: newMedal || undefined, f: this.room || mode === "room" ? 1 : 0, rc: this.room ? this.room.code : undefined,
        mk: tour ? tour.marks.slice() : mode === "daily" ? list.slice() : undefined, tl: tour ? undefined : g.line.map((e) => { const p = g.placements.find((q) => q.id === e.card.id); return [e.card.id, e.start ? 2 : e.correct ? 1 : 0].concat(p && !p.correct ? [Math.abs(p.finalIndex - p.dropIndex)] : []); }) });
    }
    let result = null;
    const again = mode === "daily" && this.daily.again;
    if (mode === "daily" && !again) {
      result = { score: g.score, length: g.length || this.o.dailyLength, marks: list, deck: deck.id, offs: g.placements.map((p) => Math.abs(p.finalIndex - p.dropIndex)), mode: "classic", level: this.lvl };
      this.st.set("daily:" + this.daily.day, result);
      this.st.del(this.dailyMovesKey(this.daily.day, deck, this.lvl));
      if (!this.daily.past) this.dailyDayDone(this.daily.day);
    }
    // The game is finished, so there is nothing left to carry on.
    if (mode === "classic" || (tour && !given)) this.st.del("carry");
    if (typeof this.o.onGameOver === "function") {
      try { this.o.onGameOver({ deck: deck.id, mode: mode, daily: mode === "daily", score: score, bestStreak: g.bestStreak, placements: g.placements.slice(), outcome: g.outcome }); }
      catch (err) { console.error(err); }
    }
    const perfect = mode === "daily" && g.score === (g.length || this.o.dailyLength);
    const finished = tour && g.lives > 0 && tour.at >= tour.stops.length;
    const tourBest = tour && !given && score > tour.startedBest && score > 0;
    const won = given && score > given.score;
    if (given && given.by && !tour && this.sendBack) this.sendBack(given.by, "classic", score, { deck: deck.id, code: given.code, beat: given.score }); // Round 29: the result goes back
    const title = mode === "daily" ? tx("{a} of {b}", { a: g.score, b: g.length || this.o.dailyLength }) : mode === "practice" ? tx("{a} of {b}", { a: g.score, b: g.length }) : tx("{n} right", { n: score });
    const words = [];
    if (given) words.push(given.name && root.Triviw._.beatLine ? root.Triviw._.beatLine(score, given.score, given.name) : won ? tx("You beat your friend's {n}!", { n: given.score }) : score === given.score ? tx("You tied with your friend on {n}", { n: score }) : tx("Your friend got {n}", { n: given.score }));
    if (tour) words.push(finished ? tx("You finished the tour!") : tx("You reached stop {a} of {b}", { a: tour.at, b: tour.stops.length }));
    if (tourBest && tour.startedBest) words.push(tx("New best, up from {n}", { n: tour.startedBest }));
    if (mode === "practice") words.push(g.score === g.length ? tx("You got them all") : tx("The rest stay in To practise"));
    if (perfect) words.push(tx("Perfect! Every tile in place"));
    else if (g.outcome === "deck" && !tour) words.push(tx("You placed every tile"));
    if (newBest) words.push(prev ? tx("New best, up from {n}", { n: prev }) : tx("New best"));
    else if (mode === "classic" && g.bestStreak) words.push(tx("{n} in a row, your best is {best}", { n: g.bestStreak, best: best }));
    else if (mode === "daily" && !perfect && g.bestStreak > 1) words.push(tx("Best run: {n} in a row", { n: g.bestStreak }));
    if (newMedal) words.push(newMedal === "gold" ? tx("You earned gold") : newMedal === "silver" ? tx("You earned silver") : tx("You earned bronze"));
    const art = newBest || perfect || finished || won || tourBest ? "trophy" : score >= 5 ? "medal" : "flag";
    if (newBest || perfect || finished || won || tourBest) { this.celebrate(); this.sfx("best"); } else this.sfx("over");
    // One tile's fact, the one you missed by most when it has one (11 Nov 2026: the fact is the only useful part).
    const lesson = this.factLesson(misses.slice().sort((a, b) => b.places - a.places).map((m) => m.card).concat(E.closestCall(g) || [], g.line.map((e) => e.card)));
    // What the buttons do depends on what you just played.
    const button = (cls, text, act, fn) => h("button", { class: "ru-btn" + cls, type: "button", text: text, "data-act": act, onclick: fn });
    // Today's result is built again at the tap: how it compares with everyone else's arrives a moment after the end.
    const shareBtn = (cls, text) => { const data = this.shareFor(score, list); return button(cls, text, "share", (e) => this.share(mode === "daily" ? this.shareFor(score, list) : data, e.currentTarget)); };
    const main = again ? button(" ru-btn-primary", tx("Play again"), "again", () => this.start(deck, true, { day: this.daily.day, again: true, level: this.lvl }))
      : mode === "daily" ? shareBtn(" ru-btn-primary", tx("Share"))
      : mode === "practice" ? button(" ru-btn-primary", tx("Back to History"), "notebook-back", () => this.notebook("practise"))
      : given ? shareBtn(" ru-btn-primary", given.madeUp ? tx("Challenge") : tx("Send it back"))
      : tour ? button(" ru-btn-primary", tx("Play again"), "again", () => this.startTour())
      : button(" ru-btn-primary", tx("Play again"), "again", () => this.start(deck, false));
    // Big Picture (Round 27): the end opens on the photo of the top of your path (tour: its last stop's), the score over it.
    const topCard = !tour && g && g.line && g.line.length ? g.line[g.line.length - 1].card : null;
    const panel = h("section", { class: "ru-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-end-title" },
      this.endPhoto(topCard, deck && deck.id, [mode === "daily" ? tx("Today's game") : tour ? tx("World Tour") : tx("Rank"), deck && !tour ? deck.name : null]),
      h("div", { class: "ru-end-head" },
        h("div", { class: "ru-end-art", "data-art": art }, endArt(art)),
        h("div", null,
          h("h2", { id: "ru-end-title" }, bigNums(title)), // Round 28: the score in poster figures
          words.length ? h("p", { class: "ru-end-sub", text: words.join(" · ") }) : null)),
      list.length ? marks(list) : null,
      // When the next one comes, as a quiet line under the squares (round 3: it read as a button).
      mode === "daily" && !this.daily.past ? h("p", { class: "ru-next" }, rich("Next one {when}", { when: h("b", { text: tx("in {time}", { time: hoursLeft(E.msToNextDay()) }) }) })) : null,
      mode === "classic" ? this.medalTrack(deck, best) : null,
      lesson,
      // Round 29: the same actions as every other end (src/more.js endPanel): Play again and Challenge side by side.
      h("div", { class: "ru-actions" },
        h("div", { class: "ru-actions-pair" }, main, mode === "classic" || (tour && !given) ? shareBtn("", tx("Challenge")) : null),
        h("div", { class: "ru-actions-row" },
          mode === "daily" && this.daily.past ? button("", tx("Past puzzles"), "archive", () => this.archive()) : null,
          button("", tx("Review"), "review", () => this.review(this.history()[0], "end")), // Round 23: in place of See path
          button("", tx("Home"), "home", () => this.home())),
        mode === "classic" && !tour && !given ? this.otherMode("classic", deck, this.lvl) : null),
      mode === "daily" && !this.daily.past ? this.keepGoing("classic", deck) : null,
      this.endExtras ? this.endExtras(mode) : null);
    // Which category the game ended in and how many tiles were placed; today's puzzle also says which day it was.
    if (this.note) this.note("end", again ? "replay" : mode, mode === "daily" && !this.daily.past && !again ? this.daily.day : null, mode === "daily" ? g.score : score,
      { deck: tour ? (tour.stops[Math.max(0, tour.at - 1)] || deck).id : deck.id, tiles: tour ? tour.marks.length : g.placements.length });
    if (mode === "classic" || mode === "daily") this.markTried(deck.id, "classic");
    this.overlay(panel, () => this.home(), true);
    this.fitButtons(panel);
    // Round 27 (B0, A6): a game played alone is counted with each tile placed; then where you stand today (today's
    // puzzle keeps its own standing, below).
    if (this.countGame && g && !this.room && !given && (mode === "classic" || mode === "daily") && !(this.daily && this.daily.past))
      this.countGame(mode, deck.id, mode === "daily" ? "normal" : this.lvl, score, g.placements.map((p) => [p.id, "", !!p.correct]), mode === "daily" ? null : panel);
    const dim = panel.parentElement;
    if (this.gameDone) this.gameDone(mode);
    this.say(title);
    if (mode === "daily" && !this.daily.past && !again && this.cloud) this.dailyStanding(panel, g.score);
  };

  // The first of these tiles that has a fact, as a small box on the end panel: its name, then the fact. Nothing when none has one.
  App.prototype.factLesson = function (cards) {
    const card = cards.find((c) => c && c.fact);
    return card ? h("div", { class: "ru-got" }, h("span", { class: "nm", text: card.label }), h("p", { text: card.fact })) : null;
  };

  /* After a Classic game: this category's medals as a track, your best on it, and how many more in
   * a row win the next one. It turns "game over" into the next thing to aim for. */
  App.prototype.medalTrack = function (deck, best) {
    const steps = MEDALS.slice().reverse(), top = steps[steps.length - 1][0], next = steps.find(([n]) => best < n);
    const pct = Math.min(100, Math.round((100 * best) / top));
    const nextWords = next ? (next[1] === "gold" ? tx("{n} in a row for gold", { n: next[0] }) : next[1] === "silver" ? tx("{n} in a row for silver", { n: next[0] }) : tx("{n} in a row for bronze", { n: next[0] })) : tx("Gold on {deck}", { deck: deck.name });
    return h("div", { class: "ru-mtrack", role: "img", "aria-label": nextWords },
      h("div", { class: "hd" }, h("b", { text: nextWords }),
        h("span", { text: tx("Best {n}", { n: best }) + " · " + LEVEL_NAMES[this.lvl] })),
      h("div", { class: "bar" }, h("i", { style: "width:" + pct + "%" }),
        steps.map(([n, kind]) => h("span", { class: "stop", "data-m": kind, "data-won": String(best >= n), style: "left:" + Math.round((100 * n) / top) + "%" }, h("em", { text: String(n) })))));
  };

  // The panel steps aside so you can look at what you built, tile details and all.
  App.prototype.seePath = function (dim) {
    dim.hidden = true;
    this.tray.replaceChildren(h("button", { class: "ru-btn ru-back", type: "button", text: tx("Back to results"), "data-act": "back",
      onclick: () => { dim.hidden = false; this.tray.replaceChildren(); const first = dim.querySelector("button"); if (first) first.focus({ preventScroll: true }); } }));
    const b = this.tray.querySelector("button");
    if (b) b.focus({ preventScroll: true });
  };

  /* The drawing beside the score: a trophy for a new best streak or a perfect
   * puzzle, a medal for 5 or more, a flag otherwise. */
  function endArt(kind) {
    const g = s("svg", { viewBox: "0 0 64 72", "aria-hidden": "true" });
    const add = (tag, a) => g.appendChild(s(tag, a));
    const cx = 32;
    if (kind === "trophy") {
      add("rect", { class: "base", x: cx - 19, y: 58, width: 38, height: 11, rx: 3 });
      add("rect", { class: "sun", x: cx - 6, y: 36, width: 12, height: 23, rx: 1 });
      add("path", { class: "line", d: "M" + (cx - 17) + " 12h-9a9 9 0 0 0 10 16M" + (cx + 17) + " 12h9a9 9 0 0 1-10 16" });
      add("path", { class: "sun", d: "M" + (cx - 17) + " 5h34v18a17 17 0 0 1-34 0z" });
      add("path", { class: "paper", d: star(cx, 21, 9) });
    } else if (kind === "medal") {
      add("path", { class: "violet", d: "M" + (cx - 14) + " 3h12l8 22H" + (cx - 6) + "zM" + (cx + 14) + " 3H" + (cx + 2) + "l-8 22h12z" });
      add("circle", { class: "sun", cx: cx, cy: 46, r: 22 });
      add("circle", { class: "paper", cx: cx, cy: 46, r: 13 });
      add("path", { class: "violet", d: star(cx, 46, 7) });
    } else {
      add("path", { class: "line", d: "M" + (cx - 12) + " 66V6" });
      add("path", { class: "violet", d: "M" + (cx - 12) + " 7h34l-8 10 8 10h-34z" });
      add("rect", { class: "base", x: cx - 24, y: 60, width: 24, height: 9, rx: 3 });
    }
    return g;
  }
  function star(cx, cy, r) {
    const q = r * 0.32;
    return "M" + cx + " " + (cy - r) + "L" + (cx + q) + " " + (cy - q) + "L" + (cx + r) + " " + cy + "L" + (cx + q) + " " + (cy + q) +
      "L" + cx + " " + (cy + r) + "L" + (cx - q) + " " + (cy + q) + "L" + (cx - r) + " " + cy + "L" + (cx - q) + " " + (cy - q) + "Z";
  }

  // ---- sharing: a picture of your path, your score and a way in -------------------

  App.prototype.shareLink = function () {
    if (this.o.shareUrl !== undefined) return this.o.shareUrl || "";
    return /^https?:$/.test(location.protocol) ? location.origin + location.pathname : "";
  };
  // The result as coloured squares, the form people already know how to read: nothing about the answers.
  // Green right; yellow one place off; red further. (The only emoji in the game: they're for pasting.)
  const squares = (marks, offs) => marks.map((ok, i) => (ok ? "\u{1F7E9}" : offs && offs[i] === 1 ? "\u{1F7E8}" : "\u{1F7E5}")).join("");
  const tickRow = (list) => squares(list);
  // A link to today's puzzle opens straight into it (his pick, 8 Nov 2026).
  /* His pick B, 10 Nov 2026: how today went against everyone else who played it. "Top 30% today" and "Better than 72% of
   * today's players"; on a bad day, the comfort that many found it hard too. Only with at least 5 other players. */
  App.prototype.dailyStanding = async function (panel, score) {
    const day = this.daily.day, r = await this.cloud.rpc("daily_standing", { day: day, score: score, dev: this.dev() });
    if (!r.ok || !r.data || !panel.isConnected) return;
    const d = r.data, n = d.players;
    if (!n || n < 5) return;
    const better = Math.round((100 * d.below) / n), above = n - d.atOrBelow, band = [1, 5, 10, 20, 30, 40, 50].find((b) => b >= Math.ceil((100 * (above + 1)) / (n + 1)));
    const company = Math.round((100 * d.atOrBelow) / n);
    let box = null, label = null, line = null;
    if (better >= 40) {
      label = band ? tx("Top {n}% today", { n: band }) : null;
      line = tx("Better than {n}% of today's players", { n: better });
      box = h("div", { class: "ru-stand" }, label ? h("span", { class: "ru-standchip", text: label }) : null,
        h("p", { class: "ru-standline" }, rich("Better than {n}% of today's players", { n: h("b", { text: String(better) }) })));
    } else if (company >= 30) {
      line = tx("A hard one: {n}% of today's players got {score} or fewer", { n: company, score: score });
      box = h("div", { class: "ru-stand hard" }, h("p", { class: "ru-standline" }, rich("A hard one: {n}% of today's players got {score} or fewer", { n: h("b", { text: String(company) }), score: String(score) })));
    }
    if (!box) return;
    this.standing = { day: day, no: this.daily.no, label: label, line: line };
    this.st.set("standing", this.standing); // so Share on the home screen carries it later today too
    const after = panel.querySelector(".ru-marks") || panel.querySelector(".ru-end-head");
    if (after) after.after(box);
  };
  App.prototype.dailyShare = function (no, deck, r) {
    // How it was played, when it wasn't the usual Classic at Medium (13 Nov 2026: the mode and difficulty are a choice).
    // Round 28: today's puzzle can be played in any way; Rush and Survival score a count, the others "a of b".
    const rush = r.mode === "rush" || r.mode === "survival" || !r.length, usual = (!r.mode || r.mode === "classic") && (!r.level || r.level === "normal");
    const how = usual ? "" : " · " + wayName(r.mode || "classic") + " · " + LEVEL_NAMES[r.level || "normal"];
    const saved = this.standing || this.st.get("standing", null), stand = usual && saved && saved.no === no ? saved : null;
    const base = this.shareLink(), what = (deck.top && deck.bottom ? rangeOf(deck) : deck.name) + how, heading = this.o.title + " " + tx("No. {n}", { n: no });
    const big = rush ? String(r.score) : r.score + "/" + r.length, said = rush ? tx("{n} right", { n: r.score }) : tx("{a} of {b}", { a: r.score, b: r.length });
    // Round 21, from the research on what people post (Costcodle, Bracket City, Wikitrivia: a rank named plainly; Connections:
    // the streak; long rows of squares read aloud one by one): a word for the top scores only, the streak, and a Rush row of
    // at most 10 squares with the best run beside it.
    let run = 0, bestRun = 0; (r.marks || []).forEach((ok) => { run = ok ? run + 1 : 0; bestRun = Math.max(bestRun, run); });
    const row = rush ? squares((r.marks || []).slice(0, 10)) : squares(r.marks, r.offs);
    const word = !rush && r.length && r.score === r.length ? tx("Perfect") : !rush && r.length >= 8 && r.score === r.length - 1 ? tx("Excellent") : "";
    const streakN = this.streak ? (this.streak().n || 0) : 0;
    const tail = [word, rush && bestRun >= 3 ? tx("Best run: {n} in a row", { n: bestRun }) : "", stand ? stand.label || stand.line : "", streakN >= 2 ? "\ud83d\udd25 " + tx("{n}-day streak", { n: streakN }) : ""].filter(Boolean);
    // Round 21: the link carries the category and the score, so its preview reads "Box office puzzle · Today's puzzle ·
    // 7 of 8 · Can you beat it?" with the category's picture (api/preview.js); the game itself only reads p=today.
    const tail2 = "&cat=" + encodeURIComponent(deck.id) + "&s=" + r.score + (rush ? "&m=rush" : r.length && r.length !== 8 ? "&of=" + r.length : "");
    return { kind: "daily", link: base ? base + "?p=today" + (deck.id ? tail2 : "") + (I.lang !== "en" ? "&hl=" + I.lang : "") : "", heading: heading, name: what, big: big, score: said, marks: r.marks, offs: r.offs || null,
      ask: tx("Can you beat it?"), standing: stand ? stand.label || stand.line : null,
      text: heading + ": " + what + "\n" + big + " " + row + (tail.length ? "\n" + tail.join(" \u00b7 ") : "") };
  };

  // What a finished game shares. Anything but a daily carries its own tiles, so the
  // link gives a friend the same game.
  App.prototype.shareFor = function (score, list) {
    const tour = this.mode === "tour" ? this.tour : null, g = this.g, deck = this.deck;
    if (this.mode === "daily") return this.dailyShare(this.daily.no, deck, { score: g.score, length: g.length || this.o.dailyLength, marks: list, offs: g.placements.map((p) => Math.abs(p.finalIndex - p.dropIndex)), mode: "classic", level: this.lvl });
    const name = tour ? tx("World Tour") : deck.name;
    const stops = tour ? tour.played : [{ deck: deck, order: g.dealt.slice() }];
    const base = this.shareLink();
    let link = "";
    if (base) { const u = new URL(base, location.href); u.searchParams.set("c", this.challengeCode(score, this.lvl, stops)); const fp = this.fromParams ? this.fromParams() : {}; if (fp.by) u.searchParams.set("by", fp.by); if (fp.fn) u.searchParams.set("fn", fp.fn); if (I.lang !== "en") u.searchParams.set("hl", I.lang); link = u.href; }
    return { heading: this.o.title, name: name, big: String(score), score: tx("{n} right", { n: score }), marks: list, link: link, ask: tx("Can you beat me?"), askShort: tx("Can you beat me?"),
      text: this.o.title + ": " + name + "\n" + tx("{n} right", { n: score }) + " " + tickRow(list) };
  };

  // A game with friends, shared: every player's tower of answers side by side, in the colours of the mode played.
  const WORLD_INK = { classic: "#4B2FD0", rush: "#C81E4B", tot: "#0B7A8A" };
  function drawLanes(canvas, data) {
    const W = canvas.width = 1080, H = canvas.height = 1920, x = canvas.getContext("2d");
    const font = (w, px) => w + " " + px + 'px Rubik, system-ui, sans-serif';
    const box = (l, t, w, hh, r, fill) => { r = Math.min(r, w / 2, hh / 2); x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
    const world = WORLD_INK[data.world] || WORLD_INK.classic;
    x.fillStyle = world; x.fillRect(0, 0, W, H);
    const u = 96 / 96, mx = 362, my = 120;
    drawMark(box, mx, my, u, "#FFFFFF", world);
    x.fillStyle = "#FFFFFF"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = font(800, 84); x.fillText(brand.name, mx + 122, my + 80);
    x.textAlign = "center"; x.font = font(800, 108); x.fillText(data.heading, W / 2, 390, W - 120);
    x.globalAlpha = 0.86; x.font = font(700, 50); x.fillText(data.name, W / 2, 470, W - 120); x.globalAlpha = 1;
    const lanes = data.lanes.slice(0, 6), n = lanes.length, gap = n > 4 ? 26 : 44, cw = Math.min(220, (W - 160 - gap * (n - 1)) / n), most = Math.max(1, ...lanes.map((l) => l.tiles.length));
    const room = 760, step = Math.min(78, room / most), tile = Math.max(6, step - Math.min(10, step * 0.16)), left = (W - (n * cw + (n - 1) * gap)) / 2;
    // The towers sit in the middle of the space between the title and the question, however tall they are.
    const base = 1500 - (940 - (most * step + 110)) / 2;
    lanes.forEach((l, i) => {
      const cx = left + i * (cw + gap);
      l.tiles.forEach((t, k) => {
        const top = base - (k + 1) * step + (step - tile);
        box(cx, top, cw, tile, Math.min(18, tile * 0.3), t.ok ? t.col : "rgba(10, 6, 30, 0.42)");
        if (!t.ok && tile >= 22) { x.strokeStyle = "rgba(255, 255, 255, 0.7)"; x.lineWidth = Math.max(3, tile * 0.09); x.lineCap = "round"; const m = cx + cw / 2, c = top + tile / 2, r = tile * 0.2; x.beginPath(); x.moveTo(m - r, c - r); x.lineTo(m + r, c + r); x.moveTo(m + r, c - r); x.lineTo(m - r, c + r); x.stroke(); }
      });
      x.fillStyle = "#FFFFFF"; x.font = font(800, n > 4 ? 64 : 84); x.fillText(String(l.score), cx + cw / 2, base - l.tiles.length * step - 26);
      x.font = font(800, n > 4 ? 36 : 46); x.fillText(l.name, cx + cw / 2, base + 70, cw + gap - 8);
    });
    x.font = font(800, 84); x.fillText(data.askShort || data.ask, W / 2, 1700, W - 120);
    x.fillStyle = "#FFD23F"; x.font = font(800, 60); x.fillText(brand.site(), W / 2, 1800);
  }

  // The share picture, tall enough for a story, drawn in the game's own look.
  function drawShare(canvas, data) {
    if (data.lanes) { drawLanes(canvas, data); return; }
    const W = canvas.width = 1080, H = canvas.height = 1920, x = canvas.getContext("2d");
    const font = (w, px) => w + " " + px + 'px Rubik, system-ui, sans-serif';
    const box = (l, t, w, hh, r, fill) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fillStyle = fill; x.fill(); };
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5B41E0"); g.addColorStop(0.55, "#4B2FD0"); g.addColorStop(1, "#3B22B0");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = 0.07; x.translate(880, 180); x.rotate(-0.25); box(-220, -70, 440, 150, 42, "#FFFFFF"); x.restore();
    x.save(); x.globalAlpha = 0.12; x.translate(150, 1760); x.rotate(-0.25); box(-210, -70, 420, 150, 42, "#FFD23F"); x.restore();
    // The mark and the name.
    const u = 112 / 96, mx = 330, my = 150;
    drawMark(box, mx, my, u, "#FFFFFF", "#4B2FD0");
    x.fillStyle = "#FFFFFF"; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.font = font(800, 96); x.fillText(brand.name, mx + 136, my + 92);
    // The card: lip, then face.
    const cx = 80, cy = 380, cw = 920, ch = 1040;
    box(cx, cy + 18, cw, ch, 72, "#2A1788"); box(cx, cy, cw, ch, 72, "#FFFFFF");
    x.textAlign = "center"; x.fillStyle = "#5C5677"; x.font = font(700, 52); x.fillText(data.heading.replace(new RegExp("^" + brand.name + " ?"), "") || tx("My score"), W / 2, cy + 112);
    x.fillStyle = "#17122B"; x.font = font(800, 76);
    const words = String(data.name).split(" "), lines = []; let line = "";
    words.forEach((w) => { const t = line ? line + " " + w : w; if (x.measureText(t).width > cw - 120) { lines.push(line); line = w; } else line = t; });
    lines.push(line);
    lines.slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, cy + 214 + i * 88));
    x.font = font(800, 300); x.fillText(data.big || data.score, W / 2, cy + 660, cw - 100);
    // The squares.
    const m = (data.marks || []).slice(0, 24), size = m.length > 12 ? 62 : m.length > 8 ? 76 : 88, gap = 16, per = Math.min(m.length, 8), rows = Math.ceil(m.length / 8), top = cy + 760 + (rows > 1 ? 0 : 40);
    m.forEach((ok, i) => {
      const r = Math.floor(i / 8), inRow = r < rows - 1 ? 8 : m.length - 8 * (rows - 1), rowW = inRow * size + (inRow - 1) * gap, left = (W - rowW) / 2;
      const col = ok ? "#3DDC97" : data.offs && data.offs[i] === 1 ? "#FFD23F" : "#FF7A6B";
      box(left + (i % 8) * (size + gap), top + r * (size + gap), size, size, 18, col);
    });
    void per;
    // How today went beside everyone else: a label as the same yellow pill as the end screen; a sentence on up to two lines.
    if (data.standing) {
      const said = String(data.standing); x.textAlign = "center"; x.font = font(800, 50);
      if (x.measureText(said).width <= cw - 200) {
        const pw = x.measureText(said).width + 84; box((W - pw) / 2, cy + 924, pw, 88, 44, "#FFF1C2");
        x.fillStyle = "#7A5500"; x.fillText(said, W / 2, cy + 986);
      } else {
        x.font = font(700, 42); x.fillStyle = "#5C5677";
        const sep = /\s/.test(said) ? " " : "", ws = sep ? said.split(" ") : Array.from(said), out = []; let ln = ""; // Japanese and Chinese break anywhere
        ws.forEach((w) => { const t = ln ? ln + sep + w : w; if (x.measureText(t).width > cw - 120 && ln) { out.push(ln); ln = w; } else ln = t; });
        out.push(ln);
        out.slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, cy + 962 + i * 52, cw - 80));
      }
    }
    x.textAlign = "center"; x.fillStyle = "#FFFFFF"; x.font = font(800, 84); x.fillText(data.askShort || data.ask || tx("Can you beat me?"), W / 2, 1590);
    x.fillStyle = "#FFD23F"; x.font = font(800, 60); x.fillText(brand.site(), W / 2, 1690);
  }

  App.prototype.share = async function (data, btn) {
    const [link, ref] = this.tagLink(data.link !== undefined ? data.link : this.shareLink());
    // Counted once it goes: shared, or copied; a share sheet closed unsent counts nothing (11 Nov 2026).
    const went = () => { if (this.note) this.note("share", null, data.kind || this.mode, null, { ref: ref }); };
    const old = btn.textContent;
    const text = data.text + (link ? "\n" + (data.ask || tx("Can you beat me?")) + " " + link : "");
    const copied = async () => { await navigator.clipboard.writeText(text); went(); btn.textContent = tx("Copied"); setTimeout(() => { btn.textContent = old; }, 2000); };
    if (root.TriviwNative && root.TriviwNative.on) {
      try {
        let dataUrl = null;
        try { if (document.fonts && document.fonts.load) await document.fonts.load("800 62px Rubik"); const cv = document.createElement("canvas"); drawShare(cv, data); dataUrl = cv.toDataURL("image/png"); } catch (e) { /* words alone */ }
        await root.TriviwNative.share(data.text + (data.ask ? "\n" + data.ask : ""), link, dataUrl);
        went();
        return;
      } catch (e) { if (e && /cancel/i.test(e.message || "")) return; }
    }
    try {
      if (navigator.share && root.matchMedia && root.matchMedia("(pointer: coarse)").matches) {
        let files = null;
        try {
          if (document.fonts && document.fonts.load) await document.fonts.load('800 62px Rubik');
          const canvas = document.createElement("canvas");
          drawShare(canvas, data);
          const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
          const file = blob && new File([blob], "skala.png", { type: "image/png" });
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) files = [file];
        } catch (err) { /* share the words alone */ }
        await navigator.share(files ? { text: text, files: files } : { text: text });
        went();
      } else await copied();
    } catch (err) {
      // Closing the share sheet is fine; a sheet that can't open still shouldn't leave the button dead.
      if (err && err.name === "AbortError") return;
      try { await copied(); } catch (e) { btn.textContent = tx("Couldn't share"); setTimeout(() => { btn.textContent = old; }, 2000); }
    }
  };

  // ---- choosing a language: a flag at the top, the names only after a tap (his note, 9 Nov 2026) ----

  const FLAGS = {
    gb: '<rect width="28" height="28" fill="#012169"/><path d="M0 0l28 28M28 0L0 28" stroke="#fff" stroke-width="6"/><path d="M0 0l28 28M28 0L0 28" stroke="#C8102E" stroke-width="2"/><path d="M14 0v28M0 14h28" stroke="#fff" stroke-width="9"/><path d="M14 0v28M0 14h28" stroke="#C8102E" stroke-width="5"/>',
    us: '<rect width="28" height="28" fill="#fff"/><path d="M0 2.200h28M0 6.500h28M0 10.800h28M0 15.100h28M0 19.400h28M0 23.700h28M0 28h28" stroke="#B22234" stroke-width="2.200"/><rect width="14" height="15" fill="#3C3B6E"/><g fill="#fff"><circle cx="3.500" cy="3.500" r="1"/><circle cx="7" cy="3.500" r="1"/><circle cx="10.500" cy="3.500" r="1"/><circle cx="3.500" cy="7.500" r="1"/><circle cx="7" cy="7.500" r="1"/><circle cx="10.500" cy="7.500" r="1"/><circle cx="3.500" cy="11.500" r="1"/><circle cx="7" cy="11.500" r="1"/><circle cx="10.500" cy="11.500" r="1"/></g>',
    in: '<rect width="28" height="9.400" fill="#FF9933"/><rect y="9.400" width="28" height="9.300" fill="#fff"/><rect y="18.700" width="28" height="9.300" fill="#138808"/><circle cx="14" cy="14" r="3.700" fill="none" stroke="#000080" stroke-width="1"/><circle cx="14" cy="14" r="1" fill="#000080"/>',
    es: '<rect width="28" height="28" fill="#AA151B"/><rect y="7" width="28" height="14" fill="#F1BF00"/>',
    br: '<rect width="28" height="28" fill="#009C3B"/><path d="M14 4L26 14 14 24 2 14z" fill="#FFDF00"/><circle cx="14" cy="14" r="5.500" fill="#002776"/>',
    fr: '<rect width="28" height="28" fill="#fff"/><rect width="9.400" height="28" fill="#002395"/><rect x="18.600" width="9.400" height="28" fill="#ED2939"/>',
    de: '<rect width="28" height="9.400" fill="#000"/><rect y="9.400" width="28" height="9.300" fill="#DD0000"/><rect y="18.700" width="28" height="9.300" fill="#FFCE00"/>',
    it: '<rect width="28" height="28" fill="#fff"/><rect width="9.400" height="28" fill="#009246"/><rect x="18.600" width="9.400" height="28" fill="#CE2B37"/>',
    nl: '<rect width="28" height="9.400" fill="#AE1C28"/><rect y="9.400" width="28" height="9.300" fill="#fff"/><rect y="18.700" width="28" height="9.300" fill="#21468B"/>',
    ru: '<rect width="28" height="9.400" fill="#fff"/><rect y="9.400" width="28" height="9.300" fill="#0039A6"/><rect y="18.700" width="28" height="9.300" fill="#D52B1E"/>',
    tr: '<rect width="28" height="28" fill="#E30A17"/><circle cx="11.500" cy="14" r="6.500" fill="#fff"/><circle cx="13.200" cy="14" r="5.200" fill="#E30A17"/><path d="M21.500 14l-5.200 1.700 3.200-4.400v5.400l-3.200-4.400z" fill="#fff"/>',
    id: '<rect width="28" height="14" fill="#E70011"/><rect y="14" width="28" height="14" fill="#fff"/>',
    jp: '<rect width="28" height="28" fill="#fff"/><circle cx="14" cy="14" r="7.500" fill="#BC002D"/>',
    kr: '<rect width="28" height="28" fill="#fff"/><path d="M8.800 14a5.200 5.200 0 0 1 10.400 0z" fill="#CD2E3A"/><path d="M19.200 14a5.200 5.200 0 0 1-10.400 0z" fill="#0047A0"/><path d="M8.800 14a2.600 2.600 0 0 0 5.200 0 2.600 2.600 0 0 1 5.200 0" fill="#CD2E3A"/><path d="M5 6.500l-1.800 2.400M7 8l-1.800 2.400M9 9.500L7.200 11.900M23 6.500l1.800 2.400M21 8l1.800 2.400M19 9.500l1.800 2.400M5 21.500l-1.800-2.400M7 20l-1.800-2.400M9 18.500l-1.800-2.400M23 21.500l1.800-2.400M21 20l1.800-2.400M19 18.500l1.800-2.400" stroke="#000" stroke-width="1.100" stroke-linecap="round"/>',
    cn: '<rect width="28" height="28" fill="#DE2910"/><path d="M9 6l1.500 4.600h4.800l-3.900 2.900 1.500 4.600L9 15.200l-3.900 2.900 1.500-4.600-3.900-2.900h4.800z" fill="#FFDE00"/><g fill="#FFDE00"><circle cx="17" cy="5.500" r="1.100"/><circle cx="20" cy="8.500" r="1.100"/><circle cx="20" cy="12.500" r="1.100"/><circle cx="17" cy="15.500" r="1.100"/></g>'
  };
  function flag(code, size) {
    const el = h("span", { class: "ru-flag", "aria-hidden": "true", style: "width:" + size + "px;height:" + size + "px" });
    el.innerHTML = '<svg viewBox="0 0 28 28" width="' + size + '" height="' + size + '" aria-hidden="true">' + (FLAGS[code] || FLAGS.gb) + "</svg>";
    return el;
  }
  App.prototype.langSheet = function () {
    let close;
    const pick = (code) => {
      if (code === I.lang) { close(); return; }
      this.st.set("lang", code);
      location.reload(); // every word on the page and every tile changes: the simplest way is the sure way
    };
    const panel = h("section", { class: "ru-sheet", role: "dialog", "aria-modal": "true", "aria-label": tx("Language") },
      h("div", { class: "grab", "aria-hidden": "true" }),
      h("div", { class: "hd" }, h("h3", { text: tx("Language") }), h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3))),
      h("div", { class: "ru-langs", role: "radiogroup", "aria-label": tx("Language") }, I.LANGS.map((l) => h("button", { class: "ru-langrow", type: "button", role: "radio", lang: l.code, "data-lang": l.code, "aria-checked": String(l.code === I.lang), onclick: () => pick(l.code) },
        flag(I.flagOf(l.code), 26), h("span", { class: "nm", text: l.name }), l.sub ? h("small", { text: l.sub }) : null, l.code === I.lang ? icon(TICK, 20, "currentColor", 3.2) : null))));
    close = this.overlay(panel, null, false);
  };
  App.prototype.langRow = function () {
    const now = I.LANGS.find((l) => l.code === I.lang);
    return h("button", { class: "ru-row ru-langset", type: "button", "data-act": "language-row", onclick: () => this.langSheet() },
      h("span", { class: "tx" }, h("b", { text: tx("Language") })), h("span", { class: "now" }, flag(I.flagOf(I.lang), 22), h("span", { text: now.name })), icon(PATH.next, 18, "currentColor", 2.4));
  };

  /* ---- Region (Round 26): whose categories and tiles, like YouTube's Location. Automatic follows the phone's time zone;
   * a country picked here wins (an Indian in Berlin can have India's). The cookie card still goes by where the phone is. */
  App.prototype.countryName = function (cc) {
    if (!cc) return "";
    try { return new Intl.DisplayNames([I.lang === "en" ? "en" : I.lang], { type: "region" }).of(cc.toUpperCase()) || cc.toUpperCase(); }
    catch (e) { return cc.toUpperCase(); }
  };
  App.prototype.regionSheet = function () {
    let close;
    const now = this.st.get("region", "auto") || "auto", auto = this.autoCountry();
    const pick = (code) => {
      if (code === now) { close(); return; }
      this.st.set("region", code);
      location.reload(); // categories, tiles, money and units all change: the simplest way is the sure way (as Language)
    };
    let coll = null;
    try { coll = new Intl.Collator(I.lang === "en" ? "en" : I.lang); } catch (e) { /* plain order */ }
    const list = P.countries().map((c) => ({ c: c, n: this.countryName(c) })).sort((a, b) => (coll ? coll.compare(a.n, b.n) : a.n < b.n ? -1 : 1));
    const row = (code, name, sub) => h("button", { class: "ru-langrow", type: "button", role: "radio", "data-region": code, "aria-checked": String(code === now), onclick: () => pick(code) },
      h("span", { class: "nm", text: name }), sub ? h("small", { text: sub }) : null, code === now ? icon(TICK, 20, "currentColor", 3.2) : null);
    const rows = h("div", { class: "ru-langs", role: "radiogroup", "aria-label": tx("Region") },
      row("auto", tx("Automatic"), auto ? this.countryName(auto) : null), list.map((x) => row(x.c, x.n)));
    const search = h("input", { type: "search", class: "ru-search-in", enterkeyhint: "search", autocomplete: "off", placeholder: tx("Search"), "aria-label": tx("Search"),
      oninput: () => {
        const q = search.value.trim().toLocaleLowerCase();
        rows.querySelectorAll("[data-region]").forEach((b) => { b.hidden = !!q && b.dataset.region !== "auto" && b.textContent.toLocaleLowerCase().indexOf(q) < 0; });
      } });
    const panel = h("section", { class: "ru-sheet ru-regionsheet", role: "dialog", "aria-modal": "true", "aria-label": tx("Region") },
      h("div", { class: "grab", "aria-hidden": "true" }),
      h("div", { class: "hd" }, h("h3", { text: tx("Region") }), h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3))),
      h("label", { class: "ru-search" }, icon(PATH.search, 18, "currentColor", 2.4), search),
      rows);
    close = this.overlay(panel, null, false);
  };
  App.prototype.regionRow = function () {
    const now = this.st.get("region", "auto") || "auto", here = now === "auto" ? this.autoCountry() : now;
    return h("button", { class: "ru-row ru-langset", type: "button", "data-act": "region-row", onclick: () => this.regionSheet() },
      h("span", { class: "tx" }, h("b", { text: tx("Region") })), h("span", { class: "now" }, h("span", { text: here ? this.countryName(here) : tx("Automatic") })), icon(PATH.next, 18, "currentColor", 2.4));
  };

  // ---- settings inside a game: the gear beside the question mark (his note, 9 Nov 2026) ------------

  const SPEAKER_OFF = "M4 9.5v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5";
  /* The gear, wherever a game has a header. His note, 11 Nov 2026: "instead of question mark in game, make it a short and
   * easy to follow tutorial" (coach, below), so the question mark went; this game's rules are a row in the gear. */
  App.prototype.helpButtons = function (help) {
    this.helpNow = help;
    return [
      h("button", { class: "ru-plain ru-help ru-gear", type: "button", "data-act": "gear", "aria-label": tx("Settings"), title: tx("Settings"), onclick: () => this.gameSettings() }, icon(PATH.gear, 19, "currentColor", 2.1))
    ];
  };
  // One choice out of a few, side by side: sound, difficulty, a game's mode.
  function segment(name, options, value, pick) {
    const box = h("div", { class: "ru-seg", role: "radiogroup", "aria-label": name, onkeydown: (e) => {
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const all = Array.from(box.children), at = all.indexOf(document.activeElement);
      const next = all[(at + step + all.length) % all.length];
      if (next) next.click();
    } }, options.map(([v, words, pic]) => h("button", { type: "button", role: "radio", "aria-checked": String(v === value), "data-v": String(v), onclick: () => pick(v) }, pic ? pic() : null, h("span", { text: words }))));
    return box;
  }
  function setting(title, sub, control) {
    return h("div", { class: "ru-setsec" }, h("div", { class: "ru-setlb" }, h("span", { text: title }), sub ? h("small", { text: sub }) : null), control);
  }
  App.prototype.soundControl = function (redraw) {
    return setting(tx("Sound"), null, segment(tx("Sound"), [[0, tx("Off@@volume"), () => icon(SPEAKER_OFF, 17, "currentColor", 2.4)], [1, tx("Low@@volume")], [2, tx("Medium@@volume")], [3, tx("High@@volume")]], this.volume(), (v) => { this.setVolume(v); if (v) this.sfx("right"); redraw(); }));
  };
  /* What can be changed about the game in front of you. Difficulty only where the game is yours to change: not Rush
   * (his note), not a game with friends, today's puzzle or practice. Changing it needs a new game, so with tiles
   * already placed it asks first. */
  App.prototype.levelCtl = function () {
    return null; // Round 29: no level to choose in a game (the climb); the rest of this stays for an old saved game's sake
    if (this.room) return null;
    if (this.el.dataset.state === "tot") return this.xCtl || null;
    const g = this.g, m = this.mode;
    if (!g || g.over) return null;
    const fresh = (l) => { this.st.set("level", l); this.st.del("carry"); };
    if (m === "classic") return { level: this.lvl, placed: () => g.placements.length, again: (l) => { fresh(l); this.start(this.deck, false, { level: l }); } };
    if (m === "tour" && !this.tour.given) return { level: this.tour.level, placed: () => this.tour.marks.length + g.placements.length, again: (l) => { fresh(l); this.startTour(); } };
    return null;
  };
  App.prototype.gameSettings = function () {
    const ctl = this.levelCtl();
    let close, pending = null;
    const panel = h("section", { class: "ru-sheet", role: "dialog", "aria-modal": "true", "aria-label": tx("Settings") });
    const sw = (act, words, on, flip) => h("button", { class: "ru-row ru-switch", type: "button", role: "switch", "aria-checked": String(on), "data-act": act, onclick: flip },
      h("span", { class: "tx" }, h("b", { text: words })), h("span", { class: "knob", "aria-hidden": "true" }));
    const draw = (focus) => {
      const dark = this.el.dataset.theme === "dark", less = !!this.reduce, facts = this.st.get("facts", true) !== false;
      const level = pending || (ctl && ctl.level);
      refill(panel,
        h("div", { class: "grab", "aria-hidden": "true" }),
        h("div", { class: "hd" }, h("h3", { text: tx("Settings") }), h("button", { class: "ru-plain x", type: "button", "data-act": "close", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3))),
        ctl ? setting(tx("Difficulty"), LEVEL_TEXT[level], [
          segment(tx("Difficulty"), Object.keys(E.LEVELS).map((l) => [l, LEVEL_NAMES[l]]), level, (l) => {
            if (l === ctl.level) { pending = null; draw("level"); return; }
            if (!ctl.placed()) { close(); ctl.again(l); return; }
            pending = l; draw("level");
          }),
          pending ? h("div", { class: "ru-setwarn" }, h("span", { text: pending === "easy" ? tx("Easy starts a new game") : pending === "hard" ? tx("Hard starts a new game") : tx("Medium starts a new game") }), h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "start-over", text: tx("Start over"), onclick: () => { const l = pending; close(); ctl.again(l); } })) : null
        ]) : null,
        this.soundControl(() => draw("sound")),
        h("div", { class: "ru-rows" },
          this.helpNow ? h("button", { class: "ru-row", type: "button", "data-act": "rules", onclick: () => { close(); this.helpNow(); } }, h("span", { class: "tx" }, h("b", { text: tx("How to play") })), icon(PATH.next, 18, "currentColor", 2.4)) : null,
          canVibrate() ? sw("vibrate", tx("Vibration"), vibrateOn, () => { this.setVibrate(!vibrateOn); draw("vibrate"); }) : null,
          sw("facts", tx("Show the fact after each tile"), facts, () => { this.st.set("facts", !facts); if (facts) this.dismissFact(); draw("facts"); }),
          sw("motion", tx("Less motion"), less, () => { this.setMotion(!less); draw("motion"); }),
          this.el.dataset.state === "tot" ? sw("film", tx("Film mode"), this.st.get("film", false) === true, () => { this.setFilm(this.st.get("film", false) !== true); draw("film"); }) : null,
          sw("theme", tx("Dark theme"), dark, () => { this.setTheme(!dark); draw("theme"); }),
          this.langSheet ? this.langRow() : null,
          this.o.reportEmail ? h("button", { class: "ru-row", type: "button", "data-act": "feedback", onclick: () => this.sendFeedback() }, h("span", { class: "tx" }, h("b", { text: tx("Send feedback") })), icon(PATH.next, 18, "currentColor", 2.4)) : null));
      if (focus && !this.pointer) { const b = panel.querySelector('[data-act="' + focus + '"]') || panel.querySelector('[role="radio"][aria-checked="true"]'); if (b) b.focus({ preventScroll: true }); }
    };
    draw();
    close = this.overlay(panel, null, false);
  };

  // ---- overlays: details and the rules -----------------------------------------------

  App.prototype.overlay = function (content, onClose, stay) {
    this.closeOverlay && this.closeOverlay();
    const prev = document.activeElement;
    const dim = h("div", { class: "ru-overlay", onclick: (e) => { if (e.target === dim && !stay) close(); } }, content);
    const close = () => {
      dim.remove();
      this.closeOverlay = null;
      if (onClose) onClose();
      else if (prev && prev.focus) prev.focus({ preventScroll: true });
    };
    this.el.append(dim);
    this.closeOverlay = stay ? null : close;
    const first = content.querySelector("button, a");
    if (first) first.focus({ preventScroll: true });
    return close;
  };

  App.prototype.showDetail = function (entry, inDeck) {
    const deck = inDeck || this.deck, card = entry.card;
    const f = Object.assign({}, deck.format);
    f.compactFrom = Math.max(f.compactFrom === null ? Infinity : f.compactFrom || 1000, 1e6);
    f.sig = Math.max(f.sig || 3, 4);
    const src = card.source ? sourceName(card.source) : "";
    let close;
    const panel = h("section", { class: "ru-detail", role: "dialog", "aria-modal": "true", "aria-label": card.label },
      h("button", { class: "ru-plain ru-detail-x", type: "button", "aria-label": tx("Close"), onclick: () => close() }, icon(CROSS, 20, "currentColor", 3)),
      h("h3", { text: card.label }),
      h("div", { class: "big", text: E.format(card.value, f) }),
      h("div", { class: "prop", text: deck.property || deck.name }),
      card.detail ? h("p", { text: card.detail.replace(/\.$/, "") }) : null,
      card.fact ? h("p", { class: "ru-detail-fact", text: card.fact }) : null,
      this.ytButton ? this.ytButton(card) : null,
      h("div", { class: "ru-detail-foot" },
        src ? h("a", { href: card.source, target: "_blank", rel: "noopener noreferrer" }, tx("Source: {site}", { site: src }), icon("M7 17L17 7M9 7h8v8", 16, "currentColor", 2.6)) : null,
        this.o.reportEmail ? h("button", { class: "ru-link", type: "button", "data-act": "report", text: tx("Report a mistake"), onclick: () => this.report(card, deck, panel, () => close()) }) : null));
    close = this.overlay(panel, null, false);
  };

  /* Report a mistake: what is wrong, a note, then the player's own email app
   * opens with the report written. Nothing is sent from here. */
  App.prototype.report = function (card, deck, panel, close) {
    const kinds = [tx("The number"), tx("The name or description"), tx("The fact"), tx("The translation"), tx("The source link"), tx("Something else")];
    let kind = "";
    const send = h("button", { class: "ru-btn ru-btn-primary", type: "button", "data-act": "send-report", text: tx("Email the report"), disabled: true });
    const picks = kinds.map((k) => h("button", { class: "ru-pick", type: "button", role: "radio", "aria-checked": "false", text: k,
      onclick: (e) => { kind = k; picks.forEach((b) => b.setAttribute("aria-checked", String(b === e.currentTarget))); send.disabled = false; } }));
    const note = h("textarea", { class: "ru-textarea", rows: "3", maxlength: "600", "aria-label": tx("What should it say? (optional)"), placeholder: tx("What should it say? (optional)") });
    const after = h("p", { class: "ru-small", role: "status" });
    const text = () => [
      "Tile: " + card.label + " (" + card.id + ")",
      "Category: " + deck.name + " (" + deck.id + ")",
      "Shown as: " + E.format(card.value, deck.format) + " (" + card.value + ")",
      card.source ? "Source: " + card.source : "",
      "What's wrong: " + kind + (I.lang === "en" ? "" : " (" + I.lang + ")"),
      note.value.trim() ? "Note: " + note.value.trim() : ""
    ].filter(Boolean).join("\n") + "\n\n" + this.o.title + " " + VERSION;
    send.addEventListener("click", () => {
      const href = "mailto:" + this.o.reportEmail + "?subject=" + encodeURIComponent(this.o.title + " mistake: " + card.label) + "&body=" + encodeURIComponent(text());
      const a = h("a", { href: href, style: "display:none" });
      this.el.append(a); a.click(); a.remove();
      after.replaceChildren(tx("Nothing opened? Email it to {email}", { email: this.o.reportEmail }) + " ",
        h("button", { class: "ru-link", type: "button", "data-act": "copy-report", text: tx("Copy the report"),
          onclick: async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text()); b.textContent = tx("Copied"); } catch (err) { b.textContent = tx("Couldn't copy"); } } }));
    });
    refill(panel,
      h("button", { class: "ru-plain ru-detail-x", type: "button", "aria-label": tx("Close"), onclick: close }, icon(CROSS, 20, "currentColor", 3)),
      h("h3", { text: tx("Report a mistake") }),
      h("p", { class: "prop", text: card.label + ", " + E.format(card.value, deck.format) }),
      h("div", { class: "ru-picks", role: "radiogroup", "aria-label": tx("What's wrong?") }, picks),
      note, send, after);
    picks[0].focus({ preventScroll: true });
  };

  App.prototype.showHints = function (general) {
    if (!this.track && !general) return;
    this.closeOverlay && this.closeOverlay();
    const top = this.track ? this.deck.top || tx("Highest") : tx("Highest"), wide = this.el.clientWidth >= 900;
    const step = (n, words) => h("li", null, h("span", { class: "ru-num", text: String(n) }), h("span", null, words));
    const strong = (x) => h("b", { text: x });
    const got = h("button", { class: "ru-btn", type: "button", text: tx("Got it"), onclick: () => close() });
    const card = h("div", { class: "ru-hints-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "ru-hints-title" },
      h("h2", { id: "ru-hints-title", text: tx("How to play") }),
      h("ol", null,
        step(1, wide ? rich("{drag} to where it belongs, or click a +", { drag: strong(tx("Drag the tile")) }) : rich("{pull} and let go where it belongs, or tap a +", { pull: strong(tx("Pull the tile up")) })),
        step(2, rich("{top} goes at the top", { top: strong(top) })),
        step(3, rich("{wrong} costs a heart", { wrong: strong(tx("A wrong tile")) })),
        step(4, wide ? rich("{tap} on the path to read about it", { tap: strong(tx("Click a tile")) }) : rich("{tap} on the path to read about it", { tap: strong(tx("Tap a tile")) }))),
      wide ? h("p", { class: "ru-keys", text: tx("Keys: arrows to choose a space, Enter to place it") }) : null,
      got);
    const close = this.overlay(card, null, false);
    got.focus({ preventScroll: true });
  };

  // ---- public ------------------------------------------------------------------

  root.RankUp = root.Triviw = {
    version: VERSION,
    // For src/more.js (the extra ways to play, Friends, saved progress): the app and its helpers.
    _: { refill: refill, roll: roll, bigNums: bigNums, WAYS: WAYS, wayName: wayName, tx: tx, tn: tn, tnw: tnw, rich: rich, sayLines: sayLines, rangeOf: rangeOf, segment: segment, setting: setting, SAY: SAY, App: App, h: h, s: s, icon: icon, plural: plural, label: label, pageHead: pageHead, roundButton: roundButton, marks: marks, bars: bars, drawMark: drawMark,
      PATH: PATH, TICK: TICK, CROSS: CROSS, LEVEL_NAMES: LEVEL_NAMES, LEVEL_TEXT: LEVEL_TEXT, buzz: buzz, wait: wait, clamp: clamp, hoursLeft: hoursLeft, levelBars: levelBars, endArt: endArt, MEDALS: MEDALS, hoursLeftFn: hoursLeft, win: win, art: art, HEART: HEART, RUSH_MEDALS: RUSH_MEDALS, medalName: medalName, artKey: (id) => (root.TriviwArt.has(id) ? id : "mix"), TOPICS: TOPICS, flag: flag, byEase: byEase, homeDefault: homeDefault, rangeOf: rangeOf },
    fitText: fitText,
    fitName: fitName,
    fitAlike: fitAlike,
    MIN_LABEL_PX: MIN_LABEL_PX,
    MIN_HAND_PX: MIN_HAND_PX,
    spring: spring,
    icons: ICONS,
    drawShare: drawShare,
    sourceName: sourceName,
    MIN_VALUE_PX: MIN_VALUE_PX,
    mount(el, opts) {
      if (!el) throw new Error("Triviw.mount: no element");
      const app = new App(el, opts);
      return { home: () => app.home(), play: (id, daily) => { const d = app.decks.find((x) => x.id === id); if (d) app.start(d, !!daily); }, get app() { return app; } };
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
