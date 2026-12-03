# Session notes (as of 2026-12-03, code at 6bae309, pushed)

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

## Open items
- User to look at the AI note on the phone (never seen rendered).
- Sthotralu: a blank Lines row (row 1558, song 33, G1, no Verses entry) stopped the whole collection loading on
  2026-11-30. Not re-checked since. Any line whose verse is missing from Verses does this. Offered nothing yet to
  make the reader skip rows with no Telugu.
- Missing lyrics: Ashtapadi 16, 21, 22 (as of the test export); the three singer-derived collections had few or none.
- Many videos (mostly SVBC TTD, Annamayya) have embedding off; list from mid-November in
  `src/data/videos-embedding-off.csv` (not in Git). New collections not checked. User stopped the replacement search.
- Parked by user: a better song picker for long lists (Annamayya, 279 songs on 2026-11-30): search with spelling
  tolerance, Telugu letter groups, favourites/recent, later themes.
- Older, not re-checked: six speed buttons on one phone row; delete the old GitHub token; "Listen on YouTube" link in
  Lyrics-only mode (needs go-ahead).

## Working notes
- Sandbox cannot push, run servers, or reach docs.google.com from the shell. The user pushes from their own terminal.
- To read published data, run JavaScript in the browser pane on the live site: fetch each tab's CSV and call
  `LiveData.buildData`. This checks new Sheets before pushing. Drive/Sheets connectors can read the Sheets.
- To read a published Sheet's tab ids: open its `.../pubhtml` in the browser pane, or use the Sheets connector.
- A local file:// page renders without scripts in the preview, so UI changes are only seen after a push.
- GitHub Pages takes a few minutes to update after a push.
