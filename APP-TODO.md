> **Superseded on 27 Nov 2026 by LAUNCH.md** (one launch document). Kept for its history.

# Triviw: everything left to get it into the App Store and Google Play

Route chosen 9 Nov 2026: Capacitor for both iPhone and Android. Tick items off here as they're done.

**Where we are: testing (9 Nov 2026).** The web link goes to friends and on LinkedIn first. Everything below for the stores is parked until testing is done. Round 6 built: settings inside the game, playing with friends, 13 languages (ROUND6.md). Item 54 (send the link) can happen today.

Expect 3 to 4 weeks, mostly Google's 14-day tester rule. Cost: $124 in the first year, plus about $12 a year for a web address.

## 1. Decide first (Agosh)
- [ ] 1. Buy a web address, or stay on triviw.vercel.app. Recommended: buy one now, because shared links and app links depend on it and changing it later breaks them.
- [x] 2. Launch with or without the database. **With it: on since 9 Nov 2026.** When building the apps, set the live values for that build so invites work in them (GO-LIVE.md).
- [ ] 3. Sign up as an individual or a company. An individual is quickest, and the legal name shows as the seller. A company needs extra paperwork.
- [ ] 4. Choose the public contact email. The stores show it, and the game currently uses his Gmail.
- [ ] 5. Confirm it stays free with no ads, because the store listing promises that.

## 2. Accounts and tools (Agosh)
- [ ] 6. Install Xcode (free) and accept its licence.
- [ ] 7. Install Android Studio (free) and accept its licences.
- [ ] 8. Join the Apple Developer Program: $99 a year, with an ID check.
- [ ] 9. Create a Google Play Console account: $25 once, with an ID check.
- [ ] 10. Have a real iPhone and a real Android phone to test on, ideally a cheap Android too.
- [ ] 11. If buying a web address: buy it (Claude connects it).
- [x] 12. Sign in to Supabase once: done 9 Nov 2026. The Google sign-in setup and a Gmail app password are only needed if sign-in is turned on.

## 3. Build the apps (Claude)
- [ ] 13. Add the Android app with Capacitor and remove the old Android setup.
- [ ] 14. Make Android's icons, launch screen and notification icon.
- [ ] 15. Update the iPhone icon and launch screen to the new violet (they still use the old one).
- [ ] 16. Stop the website's offline helper running inside the apps, or an update could show an old version.
- [ ] 17. Hide the "add to home screen" prompts inside the apps (Settings would show one on Android).
- [ ] 18. Keep sign-in out of the first app version (a prompt would appear once the database is on).
- [ ] 19. Leave website-only files out of the app: over 4 MB of its 5.7 MB, before the 12 language files (about 4 MB more, keep those).
- [ ] 20. Make Android's Back button step through the game properly.
- [ ] 21. Keep the game clear of Android's camera cut-out and bottom bar.
- [ ] 22. Lock Android phones to upright, like the iPhone.
- [ ] 23. Set up the evening reminder on Android.
- [ ] 24. Make shared links open the app when it's installed (needs item 1).
- [ ] 25. Use one version number everywhere (the game says 1.2.0, the iPhone project 1.0).
- [ ] 26. Keep the app signing keys out of GitHub.
- [ ] 27. Add a support page: Apple requires one.
- [ ] 28. Update the build commands and store instructions, which still describe the old Android route.
- [ ] 29. Build the iPhone app for the first time and fix what breaks.
- [ ] 30. Build the Android app for the first time and fix what breaks.

## 4. Test on real phones (Agosh taps, Claude fixes)
- [ ] 31. The fire runs smoothly, especially on a cheap Android.
- [ ] 32. Dragging tiles feels right, with no lag.
- [ ] 33. Sound works, including with the iPhone's silent switch on.
- [ ] 34. Vibration works.
- [ ] 35. Sharing works, with the picture, into WhatsApp and others.
- [ ] 36. The evening reminder arrives, and not after playing that day.
- [ ] 37. Progress survives closing the app, restarting the phone and updating the app.
- [ ] 38. It plays in airplane mode.
- [ ] 39. The streak and today's trivia change over at midnight.
- [ ] 40. Links work: sources, privacy policy, the report-a-mistake email.
- [ ] 41. The keyboard doesn't cover the text boxes in Settle it and Know me.
- [ ] 42. It looks right on small phones, big phones, and iPad upright and sideways.
- [ ] 43. The mode colour change and the phone's top bar look right on both.
- [ ] 44. Dark theme looks right on both.

## 5. Check the content
- [ ] 44a. Agosh: one native-speaking friend per language reads it (Report a mistake now has "The translation").
- [ ] 45. Claude: spot-check the rewritten facts and tile lines for meaning. A script confirmed no numbers or names were added, but nobody has read them all.
- [ ] 46. Claude: refresh numbers that go stale (net worth, followers, streams, prices, population).
- [ ] 47. Claude: take brand names like Spotify out of the store text.
- [ ] 48. Claude: make the privacy policy match exactly what the first app version does.
- [ ] 49. Both: check the name Triviw is free in both stores and isn't someone's trademark.

## 6. Store pages (Claude writes, Agosh pastes and clicks)
- [ ] 50. Reserve the app name in both stores.
- [ ] 51. Make the final store pictures from the final build.
- [ ] 52. Apple: listing text, category, support and privacy links, age rating, privacy answers, EU seller status, note for the reviewer.
- [ ] 53. Google: listing text, feature graphic, content rating, data safety, target audience, ads declaration, EU seller status.

## 7. Test with people
- [ ] 54. Agosh: send the web link to friends now. It doesn't need to wait for the apps.
- [ ] 55. Agosh: back up Android's signing key and passwords somewhere safe.
- [ ] 56. Both: put the iPhone app on TestFlight, Apple's app for testers, and invite friends.
- [ ] 57. Agosh: get 12 Android testers and run Google's closed test for 14 days in a row. This is the longest wait, so start early.
- [ ] 58. Claude: fix what testers find and send new test versions.

## 8. Launch (Claude prepares, Agosh presses the buttons)
- [ ] 59. Submit to Apple. Review usually takes a day or two; a first rejection is common and usually fixable.
- [ ] 60. After the 14 days, apply for Google production. Review takes about a week.
- [ ] 61. Release in both stores.
- [ ] 62. Add App Store and Google Play buttons to the website, and point shared links at them.

## 9. After launch (ongoing)
- [ ] 63. Send each game update to both stores as a new version (the website still updates instantly).
- [ ] 64. Watch crash reports and store reviews.
- [ ] 65. Renew Apple's membership every year, or the app comes down.
- [ ] 66. Update the apps for each year's new iPhone and Android rules.
- [ ] 67. Refresh the numbers that go stale, regularly.
- [ ] 68. Rework the Friends games, as he said he would later.
- [x] 69. The daily job that stops the free plan pausing: on, and its first run passed (9 Nov 2026).
- [ ] 70. Optional: list it in the Microsoft Store (free).
