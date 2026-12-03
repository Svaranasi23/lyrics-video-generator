# Session notes (as of 2026-12-03, code at 26d2d50, pushed)

Latest state of Sing Along. Read this after a /clear. Project rules are in CLAUDE.md and README.md.

## Current state
- 7 collections in docs/collections.js (slug = title shown):
  jayadeva-ashtapadi; traditional-songs = Lalitha Sangeetham; annamayya-songs; harathi-songs;
  p-susheela-songs = Lalitha Sangeetham 2; s-janaki-songs = Sthotralu;
  sp-balasubrahmanyam-songs = "SP Balasubrahmanyam - Private Songs". Old slugs are kept on purpose so links keep working.
- The three newest Sheets have their own tab ids (see collections.js); the older four share one set.
- Another Claude chat (not Claude Code) is adding stotra lyrics to the Sheets. The user reorganises songs between Sheets,
  so song counts change; read the live data before quoting any.
- Song list: song name only, in the chosen language (`title_te`, optional `title_dev`), numbers sorted by value.
- A song made only of `sloka` verses shows them as its lyrics; slokas beside a gitam stay behind "Opening slokas".
- Phone view has a Refresh button; Sheet fetches use `cache: "no-store"`. The Collections pop-up focuses its heading.
- One general "meanings are mostly AI-generated" note at the end of lyrics and on the home page.
  The user rejected a note inside every meaning box (takes too much room).
- Shared scripts are at `?v=16` in index.html and player.html. Bump when collections.js or live_data.js changes.
- `sh src/check.sh` passes.

## Verse codes (built 2026-12-03; see README "Verse codes")
The reader no longer reads the Verses tab; type comes from the verse code; labels are translated in the page.
Pushed (13ad739). All Sheets recoded; checked on the published Sheets 2026-12-03 (only P, A, C, S, D codes, no split
duplicates; hidden slokas only in Jayadeva). User checked the labels on the phone. A meaning opened with ⓘ now closes on a tap elsewhere (2026-12-03,
to push and try). Pending: Verses tabs removed (other Claude chat,
only after the user confirms).

- Meaning source (built 2026-12-03): shown under the lyrics from the Songs tab (`Meaning source` / `Meanings_src`),
  else the AI warning. To commit, push and try on the phone.
- Verses tab check 2026-12-03: Sthotralu matches Lines; Jayadeva Verses holds older meanings (Lines rewritten, likely
  from the 1877 source; user to confirm). No Verses tab deleted yet.

- Meaning source committed (3e881fa). Lines tab being renamed to Lyrics (code and README updated; tab IDs unchanged,
  so the rename and the push can happen in any order). Verses tabs and "Read me" tabs: other Claude chat.

- All timing code removed from player.html (2026-12-03): tapping a line does nothing; Space plays/pauses; speed and
  chapter end-stop kept. To commit, push and try on the phone. Old gg-sync keys may remain in browser storage, unused.

- Song context (Ashtapadi `Song_Context`, `Song_Context_en`) shows above the first verse, in place of the
  "Ashtapadi" heading (which returns after opening slokas). Built 2026-12-03; to commit, push, try on phone.

## Open items
(Reviewed with the user 2026-12-03.)
- Missing lyrics: Ashtapadi 16, 21, 22 (as of the test export).
- Videos with embedding off: ongoing; user replaces them as they come across them. User believes the newer collections
  were given only working videos. Old list: `src/data/videos-embedding-off.csv` (not in Git).
- Blank Lines row stopping a collection: Sthotralu loads fine per user. The reader has not been changed.

Closed or parked: gear menu closes on tap outside or Done (user verified on phone); AI note seen by user on a
stotra with meanings; six speed buttons fit one phone row (user saw); old GitHub token deleted, new one active;
"Listen on YouTube" link in Lyrics-only mode not added (Show video is in the gear menu); better song picker parked
(long list is OK for now).

## Working notes
- Sandbox cannot push, run servers, or reach docs.google.com from the shell. The user pushes from their own terminal.
- To read published data, run JavaScript in the browser pane on the live site: fetch each tab's CSV and call
  `LiveData.buildData`. This checks new Sheets before pushing. Drive/Sheets connectors can read the Sheets.
- To read a published Sheet's tab ids: open its `.../pubhtml` in the browser pane, or use the Sheets connector.
- A local file:// page renders without scripts in the preview, so UI changes are only seen after a push.
- GitHub Pages takes a few minutes to update after a push.
