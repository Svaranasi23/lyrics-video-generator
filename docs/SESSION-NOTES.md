# Session notes (as of 2026-12-03, code at a69f8a2, pushed)

Latest state of Sing Along. Read this after a /clear. Project rules are in CLAUDE.md; how the page and Sheets work is
in README.md (rewritten 2026-12-03).

## 2026-12-30: Devulapalli Gitalu collection
- Added `devulapalli-gitalu` (49 songs DK001-DK049, 71 videos, lyrics for 11 songs), last in the list. Scripts at `?v=39`.
- All 49 titles are also still in Lalitha Sangeetham (76 songs that day). Open: whether to remove them from that Sheet.

## 2026-12-26: Veda Mantra collection
- Added `veda-mantra` (10 songs VM001-VM010, 191 `S` rows, 13 videos, no chant columns), last in the list. Scripts at `?v=37`.
- Opening a meaning with ⓘ now scrolls it into view if it lands off screen (long verses), in every collection.
- Accent marks (U+0951, U+0952, U+1CDA) show in Telugu and Devanagari with the existing Noto Serif fonts (browser pane, not a real phone).
- Sheet gaps: `meaning_en` has no line breaks (Telugu meanings do); Chamakam Telugu meanings are mostly one paragraph.
- In the local preview, the first recording of VM001, VM003, VM006, VM008, VM009 and VM010 refused embedding (error 150),
  although YouTube's oEmbed said fine. Check on the live page.

## End of 2026-12-15: read this first (pushed to af13e61)
- Lyrics only is a plain toggle (cream, same size as the pickers); highlight only when on. Hover outline only on devices with a mouse
  (a tapped button on the phone stayed outlined). "Other YouTube link" and "Copy added videos" are removed.
- **Aksharas** (syllable count above each word): optional `aksharas` column on the Lyrics tab, one number per space-separated word of the
  *chant* text, shown in the chanting view only (`aksharaCounts`, `chantHtml(text, counts)`, `.ak` CSS). A row whose count of numbers
  differs from its words shows plain (safe fallback). Filled for Sthotralu ST055 (Lalita Sahasranama); 182 of 183 rows verified against my own
  syllable count. **Open: row S187 has 3 numbers for 8 words**, so it shows none until the Sheet is completed.
- **Feedback button** is in the code but hidden: set `FEEDBACK.url` (a Google Form /viewform link) near `OWN_SONGS` in player.html; optional
  `songEntry` / `collectionEntry` ids prefill the song and collection. The user will do this later.
- Checking against live data: the sandbox blocks docs.google.com unless the Bash call lists it in `allowed_domains`. A copy of the Sthotralu
  tabs sits in `docs/fixture/st/` (ignored by Git): open `player.html?c=s-janaki-songs&fixture=fixture/st#ggST055`.
- Not seen on a real phone yet: the Lyrics only button size, and the numbers above the words.

## End of 2026-12-14: read this first
- Pushed and live: Chanting view, metre line, `+` / yati / tie markers, verse number kept together, chanting help.
- The page no longer transforms visarga sandhi (the 09f388d rule is removed): chant columns are shown exactly as
  stored. Scripts at `?v=33`. The three live Sheets had no visarga `+` left that day.
- Visarga sandhi is written in the Sheets' chant columns by the user's separate Claude chat, not by the app.
- Possible later: on a phone, long chant lines can wrap after a `-` and look like a line break.
- `src/data/sandhi-review.csv` (local, not in Git) lists the `+` breaks as they were before the Sheets changed.

## Metre line and new chant markers (2026-12-14)
- Chanting view (commits 40091c9, 541b0f7) is pushed and works on the user's iPhone.
- Songs columns `chandas`, `syllables`, `yati` show above the first verse (Sthotralu, Narayaneeyam, Mooka).
- Chant markers are empty spans drawn by CSS (`-`, yati ` · `, `+`, `‿`), so copied text has none. Scripts at `?v=30`.

## Chanting view (2026-12-14, not pushed)
- "Chanting view" button (Display settings / ⚙) on collections whose Lyrics tab has `*_chant` columns; see README.
  Shared scripts are at `?v=29`. The page only reads those columns.
- Live Mooka Panchasati that day: 510 rows, `-`, ` +` and `‿` in all three scripts, every `‿` paired, markers agree
  across scripts. Not tried on a real iPhone. Open: long chant lines can wrap after a `-` on a phone.

## Current state
All pushed. User confirmed on the phone that it works (full width, new top bar, "No lyrics" button). Only the
large-font check on the user's mother's phone is still unconfirmed.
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
- A meaning opened with ⓘ closes on a tap elsewhere. The phone gear menu closes on a tap outside.
- All timing code removed: tapping a line does nothing; Space plays/pauses; speed and chapter end-stop kept.
- Phone top bar: collection name 19px semibold; SPB Telugu name shortened in `names.te` (home page keeps the long one).
- Large phone fonts: long words now wrap instead of being cut off (checked in a simulated 320px view).
- Phone layout: verse code and ⓘ sit above each verse, and every song in every collection uses the full width
  (`width:100%; margin:0` on the phone `main`).
- "+ Your own song" is hidden (`OWN_SONGS = false` in player.html), including songs saved earlier in a browser. A song
  without lyrics now says "Lyrics have not been added to the app yet." Deleted `src/convert_to_template.py`.
- The video switch is solid accent colour; for a song without lyrics it reads "No lyrics", greyed and dashed, and the
  video shows (the saved choice returns on the next song). (a7240af)
- Phone top: name with ↻ ⇄ ⚙; song, recording, Lyrics only / Show video and language on the second line. ⚙ opens a
  small menu (speed 0.5 to 1.25, display toggles shown only when the song has them, A−/A+); no title card, Done button,
  "Display settings" heading or Copy added videos there. Pickers are narrow (about 85px at 375px wide).
- Shared scripts are at `?v=22` in index.html and player.html. Bump when collections.js or live_data.js changes.

## Writer line (35fc7cb, pushed)
- Above the first verse: "Writer: <name>" (label follows the language; name as typed in the Sheet). Hidden when the
  collection title contains the name (Jayadeva, Annamayya). `LiveData.writerLine`, unit tested.

## Line numbers removed (a69f8a2, pushed)
- Neither reader uses `line_no`; lines follow the Sheet's row order and codes come only from `verse`. Shared scripts
  are at `?v=23`. The user removed the column from the Ashtapadi Sheet; the others may still have it (ignored).

## Narayaneeyam added (2026-12-07, e4fad7c, pushed)
- 8th collection, slug `narayaneeyam`, tab gids 0/1/2; shared scripts bumped to `?v=24`.
- Live Sheet that day: 100 Dasakams, lyrics (S verse codes) for 1 to 6, no videos. Reader and tests pass;
  not yet seen on the page.

## App name on the phone (2026-12-07, 90abdf3, pushed)
- Small "Sing Along" line above the collection name in the phone top bar (bar 47px to 55px).

## Collections popup (2026-12-07, bb03900, pushed)
- Only the list scrolls; the heading, "All collections page" and Close stay on screen.

## Song counts in the popup (2026-12-08, b05f68a, pushed)
- Each name shows its song count, read from that Sheet's Songs tab when the popup opens (`LiveData.songCount`);
  last counts are kept in localStorage `gg-counts`. Home page has none. Shared scripts are at `?v=25`.

## Favorites (2026-12-08, 8c42ff2, pushed)
- ☆ on the player, "★ Favorites" first in the collections popup, "Share list" link (`player.html?c=..#fav=slug.1.5~..`).
  localStorage `gg-favorites`, all collections. No server, no accounts. Pure parts in live_data.js, unit tested.
  Scripts at `?v=26`.
- Tested in a self-contained copy with stubbed storage and Sheets. Not tested on a real phone: share sheet, opening a
  shared link, and whether a Home Screen icon on iPhone keeps its own list apart from the browser's.
- Later, if wanted: accounts/sync, a "Report a mistake" form. Check lyrics rights before promoting widely.

## Collection changes (2026-12-08, 8c42ff2, pushed)
- Removed Lalitha Sangeetham 2 (`p-susheela-songs`) and SPB (`sp-balasubrahmanyam-songs`); their Sheets are untouched.
- Added `bhajans` (1 song that day). Lalitha Sangeetham blurb no longer mentions aarti. 7 collections.
- Order on screen = order in collections.js, set by the user: Sthotralu, Bhajans, Annamayya, Lalitha Sangeetham,
  Harathi, Jayadeva, Narayaneeyam. The unprefixed saved data now belongs to jayadeva-ashtapadi by slug, not position.
  A link with no `?c=` opens the first one (Sthotralu).
- Earlier notes below about the two removed collections are history.

## Song list bullets and search (2026-12-08, 43177f2 pushed; small bullet • after it)
- • (was ●, too heavy on the iPhone) before each name in the song dropdown (user: mom couldn't tell wrapped lines apart; boxes felt too crowded).
- 🔍 in the phone top bar replaced ↻, which is now "Reload latest lyrics" in ⚙. Search covers song names in all
  collections, this one first (`LiveData.searchSongs`). Scripts at `?v=27`.
- Not tested on a phone: the keyboard over the search popup, and the dropdown bullets.

## App strip with Refresh (2026-12-08, not pushed yet)
- Phone: orange "♪ Sing Along" strip with a labelled "↻ Refresh" above the collection name (replaces the small name
  line and the reload entry in ⚙).

## More collections (2026-12-09; all pushed, last commit 1294d85)
- Added `ramadasu` (20 songs, all with lyrics and video), `shyama-sastri` and `muthuswami-dikshitar` (Sheets have no
  songs yet, so they open empty), at the end of the list. 10 collections.
- Added `tyagaraja` (14 songs, all with lyrics and video) once published; listed before Shyama Sastri. 11 collections.
- 2026-12-10: added `mooka-panchasati` (Mooka Panchasati, five satakams; tab gids 0/1/2) at the end of the list. 12
  collections.
- This session's sandbox could not reach docs.google.com from curl after the first call; the live page's `fetch` in
  the browser pane worked for reading Sheets.

## Help card and dropdown labels (2026-12-10)
- Song / Singer / Script dropdowns now have a small word beside them (above them on a phone). A "?" button (phone
  bar after ⚙; "? Help" in the computer's top row) opens a card listing each control in one line. It opens by itself
  once per browser (`gg-help-seen`).
- Help card fits one screen: tighter rows on a phone, only the list scrolls when the text is very large, and the
  OK button always stays in view (mom lost it off the bottom). A tap outside the card also closes it.
- A song with no recording now hides the video, Singer and Lyrics only, pauses the old video and shows "No
  recording for this song yet". Before, the previous song's video stayed.
  Side effect: "Other YouTube link…" (in the Singer list) can't be reached for such songs; add recordings in the Sheet.

## Text song ids (2026-12-10)
- `song_no` may be a text id like `TY030` as well as a number, on all three tabs. Same rule in `live_data.js` and
  `build.py` (parity holds). Favorites, share links (`slug.TY030`), search and the page address (`#ggTY030`) handle them.
- A number-looking id (`030`, `3.0`) is still a number (30, 3), so `030` and `30` are the same song.

## Phone song list (2026-12-11)
- The iPhone's own picker ignores the page's fonts and spacing, so on a phone the Song dropdown is replaced by a
  button that opens the Search panel listing every song of the collection (lyrics font, tighter rows, the song on
  screen highlighted, no keyboard). Typing searches as before; 🔍 still opens with the keyboard. Computer unchanged.
- Singer and Script work the same way on a phone (2026-12-11): each opens a short list panel
  instead of the iPhone picker, current choice highlighted.
- User decision (2026-12-11): menus, labels, help and notes are English only. Only song names (and the lyrics) follow
  the script. The earlier Telugu menu text (help card, labels, search panel) was removed.

## Open items
- Sthotralu Sheet (seen 2026-12-11): Annapurnashtakam (ST002) has two different videos with the same label
  "M.S. Subbulakshmi, Radha Viswanathan", both starting at 0:08, so the Singer list shows two identical rows. Relabel
  one, or delete it if it's a duplicate.
- Undecided: hide "Other YouTube link…" from the Singer list on phones, so mom can't tap it by mistake?
- The user's phone showed the "…timed out). Showing the saved copy…" banner (2026-12-11): the live Sheet didn't load
  in time. Look into it if it keeps happening.
- Ashtapadi Sheet (user's edits; seen 2026-12-03): the Read me tab's Lyrics headers row still lists `line_no`; song 5
  verse C3 has Bengali letters in the Devanagari cell.
- Harathi Songs tab: four songs have "Mangala harati" as `writer`, which the page now shows as a writer.
- Writer line and row-order change are pushed; the user has not yet confirmed them on the phone.
- Large phone fonts: not yet confirmed on the user's mother's phone. If still cut off, ask iPhone or Android and for a
  screenshot (top bar and pickers were not tested with system font scaling).
- Missing lyrics (live Sheets, 2026-12-03): Ashtapadi none of 24; Lalitha Sangeetham 17 of 39; Annamayya 43 of 280;
  Harathi 4 of 19 (songs 12, 13, 14, 15); Sthotralu 5 of 50 (songs 4, 10, 20, 32, 36); Lalitha Sangeetham 2 all 83;
  SP Balasubrahmanyam all 74. One song each in Lalitha Sangeetham and Annamayya has no video.
- Videos with embedding off: ongoing; user replaces them as they come across them. Old list:
  `src/data/videos-embedding-off.csv` (not in Git).
- Jayadeva Sheet backup tabs can be deleted by the user when no longer wanted (the page ignores them).
- Annamayya song "శ్రమము చాలన…": its SVBC TTD recording has embedding off (user's screenshot, 2026-12-03).
- Home page still says most meanings are AI-generated; left as is.
- Source of the song contexts is not shown on the page; raised once, user did not ask for it.

Closed or parked: Verses tab removal and Lyrics rename; blank row stopping a collection (a row with no Telugu is now
ignored); AI note seen; speeds on the phone menu are 0.5 to 1.25 (desktop keeps all six); old GitHub token deleted; "Listen on YouTube" link in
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
- GitHub Pages takes a few minutes to update after a push, and phones cache a page for up to 10 minutes. If a phone
  still shows the old layout, wait or open the URL with an extra `&v=2`.

## Raga and Thalam line (2026-12-09)
- The Songs tab already had `raga` and `Thalam` columns (filled for Ramadasu, Tyagaraja, Shyama Sastri, Dikshitar). The page now reads both and shows "Raga: Varali · Thalam: Adi" under the writer, above the song context. Either part may be blank; labels follow the script picker (రాగం / తాళం, राग / ताल, Raga / Thalam).
- `LiveData.ragaLine`, `thalam` in `buildData` (header may also be `tala` or `thala`), mirrored in `src/build.py` for the parity check. Scripts at `?v=28`.
- Not yet seen on a real phone or in the browser pane (only unit tested). Check a Tyagaraja song at 375px.
