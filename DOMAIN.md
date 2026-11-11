# The day Skala gets its own domain

His plan (11 Nov 2026): no domain for now. "In case my linkedin post goes viral and a lot of people end up sharing the
app, yes then I will buy the domain." Until then the game lives at **playskala.vercel.app**, and triviw.vercel.app
sends people there with their progress. Both were free on 11 Nov: **skala.game** and **playskala.com**.

Buying it is his step. Everything after that is about twenty minutes, and the move is already built (it moved everyone
from triviw.vercel.app on 11 Nov 2026, and `test/move.py` checks it).

## Steps, in order

1. **He buys the domain.** Through Vercel (vercel.com, Domains, Buy) is the shortest road: no DNS records to copy.
   Bought elsewhere: add it to the project and copy the two records Vercel shows into the registrar.
2. **Add it to the Vercel project** `skala`: `npx vercel@latest domains add <domain> skala`. Keep playskala.vercel.app
   and triviw.vercel.app on the project: old links keep working.
3. **Point the build at it:** in Vercel's production settings, change `SKALA_HOME` to `https://<domain>/`.
4. **Move from both old addresses:** in `src/more.js`, `MOVE_FROM` becomes
   `["triviw.vercel.app", "playskala.vercel.app"]`; in `counts.html`, the same list.
5. **Change the address in the files that name it:** `index.html` (canonical, og:url, og:image, twitter:image, the
   page's JSON-LD, the share link's fallback), `robots.txt`, `sitemap.xml`, `privacy.html`, `analytics.html`'s
   fallback, `src/more.js` (`SITE`), `src/ui.js` (the privacy link's fallback), `android/twa-manifest.json` (host and
   every icon address), `supabase/functions/remind/index.ts`, `store/LISTING.md`, `docs/STORES.md`.
   `git grep -n playskala.vercel.app` lists them all.
6. **Sign-in links:** in `supabase/config.toml`, `site_url` becomes the domain and the domain joins
   `additional_redirect_urls` (keep the two old addresses); then `npx supabase config push --yes`.
7. **The reminder:** `npx supabase functions deploy remind`.
8. **Check, build, ship:** `npm test`, `python3 test/move.py` (with `MOVE_FROM` above), `python3 test/final.py counts
   links names`, then commit, push, `npx vercel@latest deploy --prod --yes` from the main folder.
9. **Check live:** open playskala.vercel.app with some progress and see it land on the domain with the progress and
   the message; open triviw.vercel.app the same way; open `<domain>/analytics.html#key=…`.
10. **Words that name the address:** the LinkedIn launch pack (Claude Doc), the README.

## What players see
Someone who played before lands on the new address with everything kept and sees "Triviw is now Skala" once (that
line is about the old name; for a move from playskala.vercel.app it should say nothing, since the name doesn't change:
step 4 needs `moveIn` to show the message only when the old address was triviw.vercel.app). Someone who never played
just lands there.
