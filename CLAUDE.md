# Sing Along: Jayadeva Ashtapadi (lyric page app)

Static web page: embeds YouTube and shows the lyrics (with optional meanings and song context) underneath, read live
from one Google Sheet per collection. Learning tool. No audio downloads (YouTube ToS). How it works: [README.md](README.md).

## Where things are
- The site is `docs/` (published by GitHub Pages from `main` `/docs`): `index.html` home page, `player.html` the
  player, `live_data.js` the Sheet reader, `collections.js` the list of collections (Sheet published IDs and tab ids).
- The page reads each collection's published Google Sheet live (tabs Songs, Lyrics, Videos). No build step
  for data. The Sheet is the master copy; `src/data/*.xlsx` exports are throwaway, used only by the tests.
- `src/build.py` (old Python build) stays as a cross-check; `src/tests/parity_live.py` proves the JS reader matches it.
- The `verse` column on the Lyrics tab is a code (P, A, C, S, D) that sets the row's type and label (README "Verse codes").
  There is no Verses tab.
- Design decisions: "+ Your own song" is hidden from users (`OWN_SONGS = false` in player.html; code kept),
  no per-line timing (the timing code was removed), meanings optional per verse (tap to reveal),
  saved data in the browser is per collection, no "Other YouTube link" / "Copy added videos" (removed: browser-only data is lost when the browser is cleared; add recordings in the Sheet).
- Phase 1 research: `Sri_Gigs/LyricVideo/phase1-market-research.md`. [docs/HANDOFF.md](docs/HANDOFF.md) is old history.

## How the user works
- Explicit Plan, Build, Test steps. Do not collapse them.
- Write and run unit tests yourself in the Build loop (`sh src/check.sh` after every change).
  Real YouTube player / mobile Safari testing is the user's (UAT); help debug from filtered logs.
- Token-conscious: targeted reads, no routine subagents.
- Commit only when asked. Phone layout changes: check several songs in more than one collection, not just one.
- Ask before pushing or changing repo visibility. Repo: `Svaranasi23/lyrics-video-generator` (public, needed for free
  Pages). Pushing needs the user's own signed-in terminal (fine-grained token); the sandbox cannot push.

## Test notes
`sh src/check.sh` runs the unit tests and the parity check (uses `.venv` for openpyxl and Node for the reader).
Page behaviour is checked in a browser with `?fixture=fixture` (reads local CSVs from `docs/fixture/`, not in Git).

## Next steps
Latest state and open items: [docs/SESSION-NOTES.md](docs/SESSION-NOTES.md) (read this first). The site is published on
GitHub Pages; Sheet content is also edited by a separate Claude chat, so check live data before relying on it.
