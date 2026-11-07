/* What every experiment shares: the cards, a short path you tap, sharing, and
 * the lab's counter. The counter sends what happened (which version, how long,
 * the score, whether Share was pressed) to the lab server on the Mac. No names,
 * no addresses: a device is a random code made on that device. */
(function () {
  "use strict";
  const E = window.RankUpEngine;
  const $ = (s, el) => (el || document).querySelector(s);
  function h(tag, attrs) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (let i = 2; i < arguments.length; i++) {
      const kid = arguments[i];
      if (kid === null || kid === undefined || kid === false) continue;
      [].concat(kid).forEach((x) => { if (x !== null && x !== undefined && x !== false) el.append(x); });
    }
    return el;
  }
  const LOGO = '<svg viewBox="0 0 74 74" fill="none" stroke="#17122B" stroke-width="5" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="40" width="18" height="28" rx="4" fill="#fff"/><rect x="28" y="24" width="18" height="44" rx="4" fill="#3DDC97"/><rect x="50" y="8" width="18" height="60" rx="4" fill="#FF7A6B"/></svg>';

  let decksP = null;
  const LAB = {
    E, h, $,
    variant: document.body.dataset.variant || "lab",
    t0: performance.now(),
    decks() { return decksP || (decksP = fetch("../dist/decks.json").then((r) => r.json()).then((j) => j.decks)); },
    logo() { const a = h("a", { class: "brand", href: "./", "aria-label": "RankUp experiments" }); a.innerHTML = LOGO + "<span>RankUp</span>"; return a; },
    device() {
      try {
        let id = localStorage.getItem("lab:device");
        if (!id) { id = Math.random().toString(36).slice(2, 10); localStorage.setItem("lab:device", id); }
        return id;
      } catch (e) { return "private"; }
    },
    // One line in the lab's log. Only on the lab server; anywhere else it does nothing.
    log(type, data) {
      const ev = Object.assign({ v: LAB.variant, t: type, dev: LAB.device(), at: Date.now(), ms: Math.round(performance.now() - LAB.t0) }, data || {});
      try {
        const body = JSON.stringify(ev);
        if (navigator.sendBeacon) navigator.sendBeacon("/log", new Blob([body], { type: "text/plain" }));
        else fetch("/log", { method: "POST", body: body, keepalive: true });
      } catch (e) { /* no lab server here */ }
    },
    // Puts these on the page in place of what was there; empty ones are skipped.
    show(el, ...kids) { el.replaceChildren(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false)); },
    toast(text) {
      let t = $(".toast");
      if (!t) { t = h("div", { class: "toast", role: "status" }); document.body.append(t); }
      t.textContent = text; t.classList.add("on");
      clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 1600);
    },
    // The phone's share sheet where there is one, else the text is copied.
    async share(text, link) {
      LAB.log("share");
      const all = text + (link ? "\n" + link : "");
      try {
        if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text: all }); return; }
        await navigator.clipboard.writeText(all); LAB.toast("Copied. Paste it to a friend.");
      } catch (e) {
        if (e && e.name === "AbortError") return;
        // Over plain http (the Wi-Fi link) phones allow neither the share sheet nor the
        // clipboard; the old way of copying still works there.
        const box = h("textarea", { style: "position:fixed;left:-9999px;top:0", readonly: true });
        box.value = all; document.body.append(box); box.select(); box.setSelectionRange(0, all.length);
        let ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { /* no way to copy */ }
        box.remove();
        LAB.toast(ok ? "Copied. Paste it to a friend." : "Couldn't copy here");
      }
    },
    linkWith(params) {
      const u = new URL(location.href.split("?")[0]);
      for (const k in params) u.searchParams.set(k, params[k]);
      return u.href;
    },
    param(k) { return new URLSearchParams(location.search).get(k); },
    seed() { return Math.floor(Math.random() * 2147483647); },
    fmt(card, deck) { return E.format(card.value, deck.format); },
    shuffle(list, rand) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    squares(list) { return h("div", { class: "squares", role: "img", "aria-label": list.filter(Boolean).length + " right, " + list.filter((x) => !x).length + " wrong" }, list.map((ok) => h("i", { class: ok ? "" : "x" }))); },
    tick: (list) => list.map((x) => (x ? "✓" : "✗")).join(""),

    /* A short path, highest at the top, that you tap: a + between every two
     * tiles. No dragging, no rolling numbers: the answer shows at once. */
    path(deck, g, onPick, lastIndex) {
      const line = g.line, n = line.length, kids = [h("span", { class: "end-sign", text: deck.top || "Highest" })];
      const slot = (j) => h("button", { class: "slot", type: "button", "aria-label": j === n ? "Above everything" : j === 0 ? "Below everything" : "Between " + line[j - 1].card.label + " and " + line[j].card.label, onclick: () => onPick(j) }, h("span", { text: "+" }));
      for (let i = n; i >= 0; i--) {
        if (!g.over) kids.push(slot(i));
        if (i > 0) {
          const e = line[i - 1];
          kids.push(h("div", { class: "tile" + (e.correct ? "" : " wrong") + (i - 1 === lastIndex ? " new" + (e.correct ? " right" : "") : "") },
            h("span", { class: "l", text: e.card.label }), h("span", { class: "n", text: LAB.fmt(e.card, deck) })));
        }
      }
      kids.push(h("span", { class: "end-sign", text: deck.bottom || "Lowest" }));
      return h("div", { class: "path" }, kids);
    },
    hand(card) {
      return h("div", { class: "hand", "aria-live": "polite" }, h("div", null, h("b", { text: card.label }), card.detail ? h("small", { text: card.detail }) : null), h("span", { class: "q", text: "?" }));
    },
    dayNo() { return E.dayNumber(E.utcDay(), "2026-11-01"); },
    dailyDeck(decks, day) {
      const list = decks.slice().sort((a, b) => (a.id < b.id ? -1 : 1));
      return list[Math.floor(E.rng(E.hash("rankup:" + day))() * list.length)];
    }
  };
  window.LAB = LAB;
  LAB.log("open", { link: location.search.length > 1 });
})();
