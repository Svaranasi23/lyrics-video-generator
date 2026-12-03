# Session notes (as of 2026-12-03, code at 5af2ac8, pushed)

Latest state of Sing Along. Read this after a /clear. Project rules are in CLAUDE.md; how the page and Sheets work is
in README.md (rewritten 2026-12-03).

## Current state
User confirmed on the phone that all of this session's fixes work.
- 7 collections in docs/collections.js (slug = title shown):
  jayadeva-ashtapadi; traditional-songs = Lalitha Sangeetham; annamayya-songs; harathi-songs;
  p-susheela-songs = Lalitha Sangeetham 2; s-janaki-songs = Sthotralu;
  sp-balasubrahmanyam-songs = "SP Balasubrahmanyam - Private Songs". Old slugs are kept on purpose so links keep working.
- Every Sheet has tabs Songs, Lyrics (renamed from Lines), Videos, Read me. All Verses tabs are gone (checked
  2026-12-03). Jayadeva also has backup tabs (tmpBackupLines, "Backup ... 2026-12-03") and Sthotralu a Sources tab;
  the page ignores them.
- All 7 published Sheets loaded with the current reader on 2026-12-03. Lalitha Sangeetham 2 and SP Balasubrahmanyam
  had songs but no lyrics rows.
- Another Claude chat (not Claude Code) edits the Sheets (stotras, meanings, tab changes). The user also moves songs
  between Sheets. Read the live data before quoting counts or contents.

## What changed 2026-12-03
- Verse codes on Lyrics `verse`: P, A, C, S, D; labels translated in the page; `S` rows are "Opening slokas" only
  beside P or C rows. Old `G` is still read (no Sheet uses it now). The Verses tab is no longer read.
- Under the lyrics: the song's meaning source (Songs `Meaning source` / `Meanings_src`), else the AI warning
  (blank, "not recorded", "unknown", "possibly AI").
- Above the first verse: song context (`Song_Context`, `Song_Context_en`; only Ashtapadi has them). It replaces the
  "Ashtapadi" heading, which returns after opening slokas.
- A meaning opened with ⓘ closes on a tap elsewhere. The phone gear menu closes on a tap outside or Done.
- All timing code removed: tapping a line does nothing; Space plays/pauses; speed and chapter end-stop kept.
- Phone top bar: collection name 19px semibold; SPB Telugu name shortened in `names.te` (home page keeps the long one).
- Shared scripts are at `?v=21` in index.html and player.html. Bump when collections.js or live_data.js changes.

## Open items
- Phone width varied by song (short lyrics gave a narrow video and lyrics box): fixed 2026-12-03 with `width:100%;
  margin:0` on the phone `main`. To commit, push and try.
- Phone lyric layout (2026-12-03): verse code and ⓘ moved above each verse so lyrics start at the song context's left
  edge. To push and try on the phone.
- Large phone fonts cut off lyrics (seen on the user's mother's phone): wrapping fix built 2026-12-03, verified with
  large A+ text in a simulated 320px view. To commit, push and try on that phone; if still cut off, ask iPhone or
  Android and for a screenshot (top bar and pickers were not tested with system font scaling).
- Missing lyrics: Ashtapadi 16, 21, 22 (as of the old test export; the other chat has edited since, so re-check live).
- Videos with embedding off: ongoing; user replaces them as they come across them. Old list:
  `src/data/videos-embedding-off.csv` (not in Git).
- `src/convert_to_template.py` (one-time converter) still writes Verses and Lines tabs. Offered to delete it; no answer.
- Source of the song contexts is not shown on the page; raised once, user did not ask for it.

Closed or parked: Verses tab removal and Lyrics rename; blank row stopping a collection (a row with no Telugu is now
ignored); AI note seen; six speed buttons fit one phone row; old GitHub token deleted; "Listen on YouTube" link in
Lyrics-only mode not added; better song picker parked (long list is OK for now). The user rejected a note inside every
meaning box.

## Working notes
- The sandbox cannot push or run a local server (.claude/launch.json is not writable). The user pushes from their own
  terminal.
- The sandbox can read published Sheets with curl when docs.google.com and *.googleusercontent.com are passed as
  allowed domains; run `docs/live_data.js` on the CSVs in Node to check live data.
- Drive/Sheets connector (2026-12-03): could edit Sthotralu, Lalitha Sangeetham 2 and SPB; reported no edit access to
  the other four.
- UI checks before a push: run the player's script in Node with a small fake DOM against `docs/fixture/`
  (`?fixture=fixture&mock`), and for layout inject the new CSS into the live page in the browser pane at phone size.
  Say that this is not the same as seeing the pushed page.
- Fixture CSVs: songs, lyrics, videos (old data with G codes). `src/tests/parity_live.py` uses the old export
  `src/data/gg-template.xlsx` (tab still named Lines; build.py accepts either).
- GitHub Pages takes a few minutes to update after a push.
