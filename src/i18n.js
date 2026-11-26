/* Skala — languages (his note, 9 Nov 2026). English lives in the code, as the text itself; every other language is a
 * file, dist/lang/<code>.json, fetched once when that language is the player's. The game opens in the phone's language
 * when there's a file for it, else in English; a choice made in the game wins after that.
 *
 *   t("Play {game} with me", { game: name })     a line, the English text being its own key
 *   tn(3, "tile", "tiles")                       "3 tiles", in each language's own plural forms
 *   rich("{a} tiles, {b} perfect", { a: node })  a line with pieces of the page inside it, returned as a list
 *
 * Numbers go through the language too (1,2 Mio. in German, 120万 in Japanese): see format() below. */
(function (root) {
  "use strict";
  const LANGS = [
    { code: "en", name: "English", flag: "gb" },
    { code: "hi", name: "हिन्दी", flag: "in" }, // Round 27 (his pick): the game's words in Hindi; tiles keep their names
    { code: "es", name: "Español", flag: "es" },
    { code: "pt", name: "Português", sub: "Brasil", flag: "br" },
    { code: "fr", name: "Français", flag: "fr" },
    { code: "de", name: "Deutsch", flag: "de" },
    { code: "it", name: "Italiano", flag: "it" },
    { code: "nl", name: "Nederlands", flag: "nl" },
    { code: "ru", name: "Русский", flag: "ru" },
    { code: "tr", name: "Türkçe", flag: "tr" },
    { code: "id", name: "Bahasa Indonesia", flag: "id" },
    { code: "ja", name: "日本語", flag: "jp" },
    { code: "ko", name: "한국어", flag: "kr" },
    { code: "zh", name: "简体中文", flag: "cn" }
  ];
  const STAMPS = "__LANG_STAMPS__";
  // Round 28: a number and the word joined to it by a hyphen ("12-day", "12-Tage-Serie") never break apart at the line's
  // end (a non-breaking hyphen, which looks the same).
  const glue = (t) => t.replace(/(\d)-(?=\p{L})/gu, "$1\u2011");
  const fill = (s, p) => glue(p ? String(s).replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m)) : String(s));
  // Russian typography: a one-letter word never ends a line, and "12-дневную" never breaks at its hyphen.
  const polish = (s) => (I.lang === "ru" ? String(s).replace(/(^|[\s(])([вкоусиаВКОУСИА])\s/g, "$1$2\u00A0").replace(/(\d)-(?=[а-яё])/g, "$1\u2011") : s);
  const I = {
    LANGS: LANGS,
    lang: "en",
    data: null,
    t(key, p) {
      const v = I.data && I.data.ui ? I.data.ui[key] : null;
      const out = fill(typeof v === "string" && v ? v : key.split("@@")[0], p); // "Medium@@volume": the part after @@ only tells the words apart
      return polish(I.lang === "de" ? out.replace(/\b1-Tage-Serie/g, "1-Tages-Serie") : out); // a compound can't change with its number any other way
    },
    // A count with its noun. English writes "1 tile" / "3 tiles"; other languages have their own forms in their file.
    tn(n, one, many) {
      const v = I.data && I.data.ui ? I.data.ui[one + "|" + many] : null;
      if (!v || typeof v !== "object") return n + " " + (n === 1 ? one : many);
      const form = I.rules ? I.rules.select(n) : "other";
      return fill(v[form] || v.other, { n: n });
    },
    // The same, without the number: for a count drawn separately.
    tnw(n, one, many) {
      const v = I.data && I.data.ui ? I.data.ui[one + "|" + many] : null;
      if (!v || typeof v !== "object") return n === 1 ? one : many;
      return v[I.rules ? I.rules.select(n) : "other"] || v.other;
    },
    capital(s) { return s ? s.charAt(0).toLocaleUpperCase(I.lang === "en" ? "en" : I.lang) + s.slice(1) : s; },
    // A line with parts of the page inside it: the words around them can come in any order.
    rich(key, parts) {
      const out = [];
      const text = I.t(key);
      let at = 0;
      text.replace(/\{(\w+)\}/g, (m, k, i) => { if (k in parts) { if (i > at) out.push(text.slice(at, i)); out.push(parts[k]); at = i + m.length; } return m; });
      if (at < text.length) out.push(text.slice(at));
      return out;
    },
    list(items) {
      if (items.length < 2) return items.join("");
      if (I.lang === "en" || !root.Intl || !Intl.ListFormat) return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
      return new Intl.ListFormat(I.lang, { style: "long", type: "conjunction" }).format(items);
    },
    // 1st, 2nd, 3rd; each language's own way, from its file.
    ord(k) {
      if (I.lang === "en") return k + (k % 100 >= 11 && k % 100 <= 13 ? "th" : k % 10 === 1 ? "st" : k % 10 === 2 ? "nd" : k % 10 === 3 ? "rd" : "th");
      const o = I.data.ord;
      return fill(typeof o === "string" ? o : o[String(k)] || o.other, { n: k });
    },
    // A number with one decimal, the language's way: 50,3 in French, 50.3 in English.
    dec1(x) { return x.toLocaleString(I.lang === "en" ? "en-US" : I.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); },
    pct(n) { return I.lang === "en" ? n + "%" : new Intl.NumberFormat(I.lang, { style: "percent", maximumFractionDigits: 0 }).format(n / 100); },
    // French puts a space before a colon: "Louvre : 22 m".
    colon(s) { return I.lang === "fr" ? s + "\u00A0: " : I.lang === "zh" || I.lang === "ja" ? s + "：" : s + ": "; },
    date(d, opts) { return d.toLocaleDateString(I.lang === "en" ? "en-GB" : I.lang, opts); },
    num(n) { return Number(n).toLocaleString(I.lang === "en" ? "en-US" : I.lang); },
    // Monday-to-Sunday letters are the same seven everywhere the week is drawn: the language's own.
    weekday(utcDay) { return new Intl.DateTimeFormat(I.lang === "en" ? "en-GB" : I.lang, { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + utcDay))); },
    // Which day a week starts on where this language is read: Sunday in Brazil, Japan and Korea.
    weekStart() { return I.lang === "pt" || I.lang === "ja" || I.lang === "ko" ? 0 : 1; },
    device() {
      const list = (root.navigator && (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) || [];
      for (const l of list) {
        const code = String(l || "").toLowerCase().split("-")[0];
        if (code === "en") return "en";
        if (LANGS.some((x) => x.code === code)) return code;
      }
      return "en";
    },
    // English in India shows India's flag, in the US the US's; everywhere else the UK's.
    flagOf(code) {
      if (code !== "en") return LANGS.find((x) => x.code === code).flag;
      const l = String((root.navigator && navigator.language) || "").toLowerCase();
      return /-in$/.test(l) ? "in" : /-us$/.test(l) ? "us" : "gb";
    },
    async init(st, base) {
      I.base = base;
      const saved = st.get("lang", null);
      const code = saved && LANGS.some((x) => x.code === saved) ? saved : I.device();
      if (code !== "en") {
        try {
          const v = STAMPS && typeof STAMPS === "object" ? STAMPS[code] : "";
          const r = await fetch(new URL("dist/lang/" + code + ".json" + (v ? "?v=" + v : ""), base));
          if (!r.ok) throw new Error(String(r.status));
          I.data = await r.json();
          I.lang = code;
          I.rules = new Intl.PluralRules(code);
          if (root.RankUpEngine) root.RankUpEngine.setLocale(I.format);
        } catch (e) { console.warn("Skala: this language didn't load, using English", e); I.data = null; I.lang = "en"; }
      }
      if (root.document) {
        document.documentElement.lang = I.lang === "zh" ? "zh-Hans" : I.lang === "pt" ? "pt-BR" : I.lang;
        document.documentElement.dataset.lang = I.lang;
        if (I.lang !== "en") document.title = "Skala: " + I.t("Put things in order");
      }
    },
    /* A language's tiles come apart from its words (Round 19, for a faster first screen): one category's when it's needed
     * first (today's), then all of them behind. Each is merged into the words file's categories. */
    async loadDeckCards(id) { return I.mergeCards(await I.getCards(I.lang + "/" + id + ".json"), id); },
    async loadCards() { return I.mergeCards(await I.getCards(I.lang + ".cards.json")); },
    async getCards(path) {
      if (I.lang === "en" || !I.data) return null;
      const v = STAMPS && typeof STAMPS === "object" ? STAMPS[I.lang] : "";
      const r = await fetch(new URL("dist/lang/" + path + (v ? "?v=" + v : ""), I.base));
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    },
    mergeCards(got, id) {
      if (!got || !I.data) return;
      I.data.decks = I.data.decks || {};
      const put = (k, cards) => { I.data.decks[k] = Object.assign({}, I.data.decks[k] || {}, { cards: cards || {} }); };
      if (id) put(id, got.cards); else Object.keys(got.decks || {}).forEach((k) => put(k, got.decks[k].cards));
    },
    // The player's language laid over the decks: names, lines, facts. Ids never change, so links work across languages.
    applyDecks(decks) {
      if (!I.data || !I.data.decks) return;
      decks.forEach((d) => {
        const o = I.data.decks[d.id];
        if (!o) return;
        ["name", "top", "bottom", "property", "range", "scope"].forEach((k) => { if (o[k]) d[k] = o[k]; });
        const c = o.cards || {};
        d.cards.forEach((card) => {
          const x = c[card.id];
          if (!x) return;
          card.label = polish(x[0] || card.label);
          card.detail = polish(x[1] !== undefined ? x[1] : card.detail);
          if (x[2]) card.fact = polish(x[2]);
          card.as = x[3] || x[0] || card.label;
        });
      });
    },
    // How a tile compares with its neighbour: the language's own sentences for this category.
    say(deckId) { return (I.data && I.data.say && I.data.say[deckId]) || null; },
    cmp(key, p) {
      const line = I.data.cmp[key];
      return I.join(line, p);
    },
    /* Puts a name into a sentence the way the language joins words: "de el Everest" is "del Everest", "de le mont" is
     * "du mont", "di il Monte" is "del Monte". */
    join(line, p) {
      let s = fill(line, p);
      const L = I.lang;
      if (L === "es") s = s.replace(/\bde el /g, "del ").replace(/\ba el /g, "al ").replace(/\bDe el /g, "Del ").replace(/\bA el /g, "Al ");
      else if (L === "fr") s = s.replace(/\bde le /g, "du ").replace(/\bde les /g, "des ").replace(/\bà le /g, "au ").replace(/\bà les /g, "aux ").replace(/\bde (du|des|de la|de l') ?/g, (m, a) => a + (a.endsWith("'") ? "" : " ")).replace(/\bque ([aeiouàáâäéèêëíîïóôöúùûüAEIOUÀÁÂÄÉÈÊËÍÎÏÓÔÖÚÙÛÜ])/g, "qu'$1").replace(/\bde ([aeiouàáâäéèêëíîïóôöúùûüAEIOUÀÁÂÄÉÈÊËÍÎÏÓÔÖÚÙÛÜ])/g, "d'$1"); // accented capitals too: qu'Ángel, d'Ölürüm Sana
      else if (L === "it") s = s.replace(/\bdi il /g, "del ").replace(/\bdi lo /g, "dello ").replace(/\bdi la /g, "della ").replace(/\bdi l'/g, "dell'").replace(/\bdi i /g, "dei ").replace(/\bdi gli /g, "degli ").replace(/\bdi le /g, "delle ").replace(/\ba il /g, "al ").replace(/\ba lo /g, "allo ").replace(/\ba la /g, "alla ").replace(/\ba l'/g, "all'").replace(/\ba i /g, "ai ").replace(/\ba gli /g, "agli ").replace(/\ba le /g, "alle ");
      else if (L === "pt") s = s.replace(/\bde o /g, "do ").replace(/\bde a /g, "da ").replace(/\bde os /g, "dos ").replace(/\bde as /g, "das ").replace(/\ba o /g, "ao ").replace(/\ba a /g, "à ").replace(/\bque o /g, "que o ");
      return s;
    }
  };

  // ---- numbers on tiles, in the player's language --------------------------------------------------

  function plain(v, sig) {
    const intDigits = Math.max(1, Math.floor(Math.log10(Math.abs(v) || 1)) + 1);
    return v.toLocaleString(I.lang, { maximumSignificantDigits: Math.min(21, Math.max(sig, intDigits)) });
  }
  // Thousands are written out (15 000), as people write them; "k" is English. China, Japan and Korea count in 万 from 10,000.
  const fullBelow = () => (I.lang === "ja" || I.lang === "ko" || I.lang === "zh" ? 1e4 : 1e6);
  function compact(v, sig, from) {
    if (Math.abs(v) < Math.max(from, fullBelow())) return plain(v, sig);
    return new Intl.NumberFormat(I.lang, { notation: "compact", compactDisplay: "short", maximumSignificantDigits: sig }).format(v);
  }
  // A deck's money sign, and the currency it means: dollars, and since Round 8 euros (football transfer fees).
  const CURRENCY = { "$": "USD", "€": "EUR", "£": "GBP" };
  function money(v, sig, from, cur) {
    // Japan, Korea and China write dollars after the number: 50億ドル, 1.5만 달러, 1760万美元. Other currencies keep their sign.
    const words = (cur || "USD") === "USD" ? I.data.units.money : null;
    if (words) {
      const body = Math.abs(v) >= Math.max(from, fullBelow()) ? new Intl.NumberFormat(I.lang, { notation: "compact", compactDisplay: "short", maximumSignificantDigits: sig }).format(v)
        : Number.isInteger(v) || Math.abs(v) >= 1000 ? plain(v, sig) : v.toLocaleString(I.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return fill(words, { n: body });
    }
    const base = { style: "currency", currency: cur || "USD", currencyDisplay: I.lang === "pt" && (cur || "USD") === "USD" ? "symbol" : "narrowSymbol" };
    if (Math.abs(v) >= Math.max(from, fullBelow())) return new Intl.NumberFormat(I.lang, Object.assign(base, { notation: "compact", compactDisplay: "short", maximumSignificantDigits: sig })).format(v);
    if (Math.abs(v) >= 1000) return new Intl.NumberFormat(I.lang, Object.assign(base, { maximumSignificantDigits: sig })).format(v);
    if (Number.isInteger(v)) return new Intl.NumberFormat(I.lang, Object.assign(base, { maximumFractionDigits: 0 })).format(v);
    return new Intl.NumberFormat(I.lang, Object.assign(base, { minimumFractionDigits: 2, maximumFractionDigits: 2 })).format(v);
  }
  const trimNum = (x, sig) => Number(x.toPrecision(sig)).toLocaleString(I.lang);
  function duration(seconds, sig) {
    const u = I.data.units, s = Math.abs(seconds), sign = seconds < 0 ? "-" : "";
    if (s >= 86400) return sign + fill(s / 86400 === 1 ? u.dayOne : u.days, { n: trimNum(s / 86400, sig) });
    if (s >= 3600 - 30) { // rounded first, then split (Round 26: 7,170 s was "1 h 60 min")
      const tm = Math.round(s / 60), h = Math.floor(tm / 60), m = tm % 60;
      return sign + fill(u.hr, { n: h }) + (m ? " " + fill(u.min, { n: m }) : "");
    }
    if (s >= 60 - 0.5) {
      const ts = Math.round(s), m = Math.floor(ts / 60), r = ts % 60;
      return sign + fill(u.min, { n: m }) + (r ? " " + fill(u.sec, { n: r }) : "");
    }
    return sign + fill(u.sec, { n: trimNum(s, sig) });
  }
  function format(v, fmt) {
    const f = fmt || {}, sig = f.sig || 3, u = I.data.units;
    switch (f.kind) {
      case "year":
        if (v < 0) return fill(u.bc, { y: -v });
        if (v < 1000) return fill(u.ad, { y: v });
        return String(v);
      case "duration":
        return duration(f.base === "minutes" ? v * 60 : v, sig);
      case "mass":
        if (Math.abs(v) < 1) return plain(v * 1000, sig) + (u.suffix[" g"] || " g");
        if (Math.abs(v) < 1000) return plain(v, sig) + (u.suffix[" kg"] || " kg");
        return compact(v / 1000, sig, f.compactFrom || 1e6) + (u.suffix[" tonnes"] || " t");
      case "distance":
        if (Math.abs(v) < 1) return plain(v * 1000, sig) + (u.suffix[" m"] || " m");
        return compact(v, sig, f.compactFrom || 1e6) + (u.suffix[" km"] || " km");
      case "crore": // outside English a crore means nothing: the same rupees, written the language's own way
        return money(v * 1e7, sig, 1e6, "INR");
      case "inr": // Round 26's rupee decks: plain rupees, written the language's own way
        return money(v, sig, 1e6, "INR");
      default: {
        const from = f.compactFrom === undefined ? 1000 : f.compactFrom === null ? Infinity : f.compactFrom;
        if (f.currency || CURRENCY[f.prefix]) return money(v, sig, from, f.currency || CURRENCY[f.prefix]);
        if (f.suffix === " years") return I.tn(v, "year", "years");
        if (f.suffix === " days") return I.tn(v, "day", "days");
        const body = compact(v, sig, from);
        return body + (f.suffix ? (u.suffix[f.suffix] !== undefined ? u.suffix[f.suffix] : f.suffix) : "");
      }
    }
  }
  // Numbers and their units stay together on a line.
  I.format = (v, f) => format(v, f).replace(/ /g, "\u00A0");
  root.TriviwI18n = I;
})(typeof globalThis !== "undefined" ? globalThis : this);
