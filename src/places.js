/* Where a player is (Round 26). His words, 26 Nov 2026: "If someone opens in India, they should see more Indian content
 * and no content specific to Europe. If someone opens in Germany, German-related content, more categories, or Europe in
 * general". The phone's time zone gives the country (a table from the IANA zone list, scripts/places-gen.mjs); the
 * country gives the region whose ratings the tiles use (India, Europe, the US and Canada, or everywhere else) and the
 * places a category can be made for (its "only" list: a region, a country, or the cricket countries). No DOM here: the
 * build and the tests use it too. */
(function (root) {
  "use strict";

  const ZONES = {
    Africa: "Abidjan:ci,Accra:gh,Addis_Ababa:et,Algiers:dz,Asmara:er,Asmera:er,Bamako:ml,Bangui:cf,Banjul:gm,Bissau:gw,Blantyre:mw,Brazzaville:cg,Bujumbura:bi,Cairo:eg,Casablanca:ma,Ceuta:es,Conakry:gn,Dakar:sn,Dar_es_Salaam:tz,Djibouti:dj,Douala:cm,El_Aaiun:eh,Freetown:sl,Gaborone:bw,Harare:zw,Johannesburg:za,Juba:ss,Kampala:ug,Khartoum:sd,Kigali:rw,Kinshasa:cd,Lagos:ng,Libreville:ga,Lome:tg,Luanda:ao,Lubumbashi:cd,Lusaka:zm,Malabo:gq,Maputo:mz,Maseru:ls,Mbabane:sz,Mogadishu:so,Monrovia:lr,Nairobi:ke,Ndjamena:td,Niamey:ne,Nouakchott:mr,Ouagadougou:bf,Porto-Novo:bj,Sao_Tome:st,Tripoli:ly,Tunis:tn,Windhoek:na",
    America: "Adak:us,Anchorage:us,Anguilla:ai,Antigua:ag,Araguaina:br,Argentina/Buenos_Aires:ar,Argentina/Catamarca:ar,Argentina/Cordoba:ar,Argentina/Jujuy:ar,Argentina/La_Rioja:ar,Argentina/Mendoza:ar,Argentina/Rio_Gallegos:ar,Argentina/Salta:ar,Argentina/San_Juan:ar,Argentina/San_Luis:ar,Argentina/Tucuman:ar,Argentina/Ushuaia:ar,Aruba:aw,Asuncion:py,Atikokan:ca,Bahia:br,Bahia_Banderas:mx,Barbados:bb,Belem:br,Belize:bz,Blanc-Sablon:ca,Boa_Vista:br,Bogota:co,Boise:us,Buenos_Aires:ar,Cambridge_Bay:ca,Campo_Grande:br,Cancun:mx,Caracas:ve,Catamarca:ar,Cayenne:gf,Cayman:ky,Chicago:us,Chihuahua:mx,Ciudad_Juarez:mx,Coral_Harbour:ca,Cordoba:ar,Costa_Rica:cr,Coyhaique:cl,Creston:ca,Cuiaba:br,Curacao:cw,Danmarkshavn:gl,Dawson:ca,Dawson_Creek:ca,Denver:us,Detroit:us,Dominica:dm,Edmonton:ca,Eirunepe:br,El_Salvador:sv,Fort_Nelson:ca,Fortaleza:br,Glace_Bay:ca,Godthab:gl,Goose_Bay:ca,Grand_Turk:tc,Grenada:gd,Guadeloupe:gp,Guatemala:gt,Guayaquil:ec,Guyana:gy,Halifax:ca,Havana:cu,Hermosillo:mx,Indiana/Indianapolis:us,Indiana/Knox:us,Indiana/Marengo:us,Indiana/Petersburg:us,Indiana/Tell_City:us,Indiana/Vevay:us,Indiana/Vincennes:us,Indiana/Winamac:us,Indianapolis:us,Inuvik:ca,Iqaluit:ca,Jamaica:jm,Jujuy:ar,Juneau:us,Kentucky/Louisville:us,Kentucky/Monticello:us,Kralendijk:bq,La_Paz:bo,Lima:pe,Los_Angeles:us,Louisville:us,Lower_Princes:sx,Maceio:br,Managua:ni,Manaus:br,Marigot:mf,Martinique:mq,Matamoros:mx,Mazatlan:mx,Mendoza:ar,Menominee:us,Merida:mx,Metlakatla:us,Mexico_City:mx,Miquelon:pm,Moncton:ca,Monterrey:mx,Montevideo:uy,Montserrat:ms,Nassau:bs,New_York:us,Nome:us,Noronha:br,North_Dakota/Beulah:us,North_Dakota/Center:us,North_Dakota/New_Salem:us,Nuuk:gl,Ojinaga:mx,Panama:pa,Paramaribo:sr,Phoenix:us,Port-au-Prince:ht,Port_of_Spain:tt,Porto_Velho:br,Puerto_Rico:pr,Punta_Arenas:cl,Rankin_Inlet:ca,Recife:br,Regina:ca,Resolute:ca,Rio_Branco:br,Santarem:br,Santiago:cl,Santo_Domingo:do,Sao_Paulo:br,Scoresbysund:gl,Sitka:us,St_Barthelemy:bl,St_Johns:ca,St_Kitts:kn,St_Lucia:lc,St_Thomas:vi,St_Vincent:vc,Swift_Current:ca,Tegucigalpa:hn,Thule:gl,Tijuana:mx,Toronto:ca,Tortola:vg,Vancouver:ca,Whitehorse:ca,Winnipeg:ca,Yakutat:us",
    Antarctica: "Casey:aq,Davis:aq,DumontDUrville:aq,Macquarie:au,Mawson:aq,McMurdo:aq,Palmer:aq,Rothera:aq,Syowa:aq,Troll:aq,Vostok:aq",
    Arctic: "Longyearbyen:sj",
    Asia: "Aden:ye,Almaty:kz,Amman:jo,Anadyr:ru,Aqtau:kz,Aqtobe:kz,Ashgabat:tm,Atyrau:kz,Baghdad:iq,Bahrain:bh,Baku:az,Bangkok:th,Barnaul:ru,Beirut:lb,Bishkek:kg,Brunei:bn,Calcutta:in,Chita:ru,Chongqing:cn,Colombo:lk,Damascus:sy,Dhaka:bd,Dili:tl,Dubai:ae,Dushanbe:tj,Famagusta:cy,Gaza:ps,Harbin:cn,Hebron:ps,Ho_Chi_Minh:vn,Hong_Kong:hk,Hovd:mn,Irkutsk:ru,Jakarta:id,Jayapura:id,Jerusalem:il,Kabul:af,Kamchatka:ru,Karachi:pk,Kashgar:cn,Kathmandu:np,Katmandu:np,Khandyga:ru,Kolkata:in,Krasnoyarsk:ru,Kuala_Lumpur:my,Kuching:my,Kuwait:kw,Macau:mo,Magadan:ru,Makassar:id,Manila:ph,Muscat:om,Nicosia:cy,Novokuznetsk:ru,Novosibirsk:ru,Omsk:ru,Oral:kz,Phnom_Penh:kh,Pontianak:id,Pyongyang:kp,Qatar:qa,Qostanay:kz,Qyzylorda:kz,Rangoon:mm,Riyadh:sa,Saigon:vn,Sakhalin:ru,Samarkand:uz,Seoul:kr,Shanghai:cn,Singapore:sg,Srednekolymsk:ru,Taipei:tw,Tashkent:uz,Tbilisi:ge,Tehran:ir,Tel_Aviv:il,Thimphu:bt,Tokyo:jp,Tomsk:ru,Ulaanbaatar:mn,Ulan_Bator:mn,Urumqi:cn,Ust-Nera:ru,Vientiane:la,Vladivostok:ru,Yakutsk:ru,Yangon:mm,Yekaterinburg:ru,Yerevan:am",
    Atlantic: "Azores:pt,Bermuda:bm,Canary:es,Cape_Verde:cv,Faeroe:fo,Faroe:fo,Madeira:pt,Reykjavik:is,South_Georgia:gs,St_Helena:sh,Stanley:fk",
    Australia: "ACT:au,Adelaide:au,Brisbane:au,Broken_Hill:au,Canberra:au,Darwin:au,Eucla:au,Hobart:au,Lindeman:au,Lord_Howe:au,Melbourne:au,NSW:au,Perth:au,Sydney:au",
    Europe: "Amsterdam:nl,Andorra:ad,Astrakhan:ru,Athens:gr,Belfast:gb,Belgrade:rs,Berlin:de,Bratislava:sk,Brussels:be,Bucharest:ro,Budapest:hu,Busingen:de,Chisinau:md,Copenhagen:dk,Dublin:ie,Gibraltar:gi,Guernsey:gg,Helsinki:fi,Isle_of_Man:im,Istanbul:tr,Jersey:je,Kaliningrad:ru,Kiev:ua,Kirov:ru,Kyiv:ua,Lisbon:pt,Ljubljana:si,London:gb,Luxembourg:lu,Madrid:es,Malta:mt,Mariehamn:ax,Minsk:by,Monaco:mc,Moscow:ru,Nicosia:cy,Oslo:no,Paris:fr,Podgorica:me,Prague:cz,Riga:lv,Rome:it,Samara:ru,San_Marino:sm,Sarajevo:ba,Saratov:ru,Simferopol:ua,Skopje:mk,Sofia:bg,Stockholm:se,Tallinn:ee,Tirane:al,Ulyanovsk:ru,Vaduz:li,Vatican:va,Vienna:at,Vilnius:lt,Volgograd:ru,Warsaw:pl,Zagreb:hr,Zurich:ch",
    Indian: "Antananarivo:mg,Chagos:io,Christmas:cx,Cocos:cc,Comoro:km,Kerguelen:tf,Mahe:sc,Maldives:mv,Mauritius:mu,Mayotte:yt,Reunion:re",
    Pacific: "Apia:ws,Auckland:nz,Bougainville:pg,Chatham:nz,Chuuk:fm,Easter:cl,Efate:vu,Enderbury:ki,Fakaofo:tk,Fiji:fj,Funafuti:tv,Galapagos:ec,Gambier:pf,Guadalcanal:sb,Guam:gu,Honolulu:us,Kanton:ki,Kiritimati:ki,Kosrae:fm,Kwajalein:mh,Majuro:mh,Marquesas:pf,Midway:um,Nauru:nr,Niue:nu,Norfolk:nf,Noumea:nc,Pago_Pago:as,Palau:pw,Pitcairn:pn,Pohnpei:fm,Ponape:fm,Port_Moresby:pg,Rarotonga:ck,Saipan:mp,Tahiti:pf,Tarawa:ki,Tongatapu:to,Truk:fm,Wake:um,Wallis:wf"
  };

  let byZone = null;
  function zoneMap() {
    if (byZone) return byZone;
    byZone = new Map();
    for (const a of Object.keys(ZONES)) for (const p of ZONES[a].split(",")) { const i = p.lastIndexOf(":"); byZone.set(a + "/" + p.slice(0, i), p.slice(i + 1)); }
    return byZone;
  }
  // The country of a time zone ("Europe/Berlin" → "de"), or null (UTC, unknown).
  function countryOf(tz) { return (tz && zoneMap().get(tz)) || null; }
  // Every country a time zone can name, for the Region setting's list.
  function countries() { return [...new Set(zoneMap().values())].sort(); }

  // Europe as the ratings mean it (Round 25's Europe/* zones, now by country): the EU, EFTA, the UK, the Balkans,
  // Ukraine, Moldova, Belarus, Russia and Turkey.
  const EUROPE = new Set(("al ad at ax ba be bg by ch cy cz de dk ee es fi fo fr gb gg gi gr hr hu ie im is it je li lt lu lv mc md me mk mt nl no pl pt " +
    "ro rs ru se si sj sk sm tr ua va xk").split(" "));
  const AMERICA = new Set("us ca pr gu as mp vi um".split(" "));
  // Where cricket is played enough for its categories (the ICC's Test countries and the West Indies' islands).
  const CRICKET = new Set("in gb ie au nz za pk lk bd af zw jm tt bb gy ag lc vc gd dm kn ky bm ai ms vg".split(" "));

  // Round 27 (his pick, 26 Nov 2026: Australia, Brazil and Latin America, Japan, Korea, Indonesia): Spanish-speaking Latin
  // America (not Brazil, its own region) and Australia with New Zealand.
  const LATAM = new Set("mx gt sv hn ni cr pa cu do co ve ec pe bo cl ar uy py".split(" "));
  const AUNZ = new Set(["au", "nz"]);
  // The ratings' region for a country: "in", "eu", "us", "au", "br", "latam", "jp", "kr", "id", or "w" (everywhere else).
  function regionOf(cc) {
    if (!cc) return "w";
    if (cc === "in" || cc === "br" || cc === "jp" || cc === "kr" || cc === "id") return cc;
    return AMERICA.has(cc) ? "us" : EUROPE.has(cc) ? "eu" : AUNZ.has(cc) ? "au" : LATAM.has(cc) ? "latam" : "w";
  }
  // The places a country is part of, for categories' "only" lists.
  function placesOf(cc) {
    const r = regionOf(cc), out = [r];
    // The Round 27 regions were "everywhere else" before: they keep what was made for it (the dollar Price category...)
    if (r !== "w" && r !== "in" && r !== "eu" && r !== "us") out.push("w");
    if (cc && cc !== r) out.push(cc);
    if (cc && CRICKET.has(cc)) out.push("cricket");
    return out;
  }
  // Whether a category shows for these places (no "only": everywhere).
  // Round 28: a retired category ("gone": the day it left) is never shown, searched or dealt in a mix; it stays in the data
  // only so that today's puzzle on the days before keeps the category it had (a day once played never changes).
  function showsFor(deck, places) { return !deck.gone && (!deck.only || !deck.only.length || deck.only.some((p) => places.indexOf(p) >= 0)); }

  const api = { countryOf, countries, regionOf, placesOf, showsFor, EUROPE, CRICKET, LATAM };
  root.SkalaPlaces = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
