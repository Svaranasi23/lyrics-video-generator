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
After the push, recode the Sheets, then the user deletes the Verses tabs and updates each "Read me" tab:
- Jayadeva Lines `verse`: G -> C (196 rows).
- Sthotralu Lines `verse`: G -> D where the Verses kind is dhyana (6 rows), else S (1044 rows total). Until then the
  S#.# slokas of songs 21, 34 and 41 sit behind "Opening slokas". Do this before deleting its Verses tab.
- Lalitha Sangeetham (34 rows) and Harathi (82): copy the line_no code into the blank `verse`.
- Annamayya: nothing. Rehearsed on the published data: no reordering, only Jayadeva has hidden slokas afterwards.
- Tell the other Claude chat to use the new codes, put meanings on Lines and leave Verses alone.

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
