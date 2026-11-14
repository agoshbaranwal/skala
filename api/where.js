// Whether to ask about cookies (Round 21, 14 Nov 2026): yes for a connection from the UK, the EU, Norway, Iceland,
// Liechtenstein or Switzerland (and the Channel Islands, the Isle of Man and Gibraltar). Vercel knows the country of the
// connection; this answers yes or no and keeps nothing: no address, no country, no log.
const ASK = new Set(["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT",
  "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH", "GG", "JE", "IM", "GI"]);
module.exports = (req, res) => {
  const c = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Access-Control-Allow-Origin", "*"); // the iPhone and Android apps ask from their own files
  res.status(200).json({ ask: ASK.has(c) });
};
