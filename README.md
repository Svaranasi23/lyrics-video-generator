# Sing Along — Jayadeva Ashtapadi

A small web page that plays a song from YouTube and shows its lyrics underneath, in Telugu,
Devanagari or English, with an optional meaning for each verse. It works on a phone (video on top,
lyrics below) and on a computer. It is a learning tool.

The page reads its songs **live from a Google Sheet**, so changing a song, a video or a meaning
never needs a rebuild or a push: edit the Sheet, then refresh the page.

## Using the page
- Pick a **song**, a **recording** and a **language** at the top.
- A small **ⓘ** beside a verse opens its meaning; tapping anywhere else closes it. **All meanings** (in Display settings) opens them all.
- **Other YouTube link…** in the recording list adds a recording on that device only. To keep it for good,
  press **Copy added videos** and paste the rows under the last row of the Sheet's **Videos** tab.
- On a phone, the **⚙** button opens the settings, the speed control and **+ Your own song**.

## The Sheet (one per collection)
Three tabs, described on the Sheet's own **Read me** tab:

| Tab | One row is… |
|---|---|
| Songs | a song (number, title, raga); optional `Meaning source` (or `Meanings_src`) |
| Lines | one line (or one cell of lines) of lyrics, in each script, with its verse code; optional `meaning_te` / `meaning_en` on the verse's first row |
| Videos | one recording of a song, with optional start and end seconds |

### Verse codes
The `verse` column on Lines says what each row is. The Sheet holds only the code; the page translates the label.

| Code | Meaning | English | Telugu | Devanagari |
|---|---|---|---|---|
| P1 | Pallavi | P1 | ప1 | प1 |
| A1 | Anupallavi | A1 | అ.ప1 | अ.प1 |
| C1 | Charanam (also an Ashtapadi's stanzas) | C1 | చ1 | च1 |
| S1 | Sloka (also chaupai, doha, gadya, chanted refrain) | S1 | శ్లో1 | श्लो1 |
| D1 | Dhyana sloka | D1 | ధ్యా1 | ध्या1 |

- Numbers may have a dot: `S1.1` is Gita Govindam sarga 1, sloka 1.
- `S` rows are tucked behind **Opening slokas** only when the same song also has `P` or `C` rows. Otherwise they show.
- Rows of one song with the same code are one verse, so give a repeated verse its own number.
- `line_no` is the order of rows within a verse. It can be blank when a verse is one row.
- The old Ashtapadi code `G` is still read as a charanam and shows its number only. Don't use it for new rows.

Meanings are typed once, on the verse's first row. The page shows only the language chosen in the dropdown: Telugu shows
`meaning_te`, English shows `meaning_en` (and falls back to the other if one is blank). A Verses tab is no longer read.

Under the lyrics of a song with meanings, the page shows its meaning source from the Songs tab (web addresses become
links). If that cell is blank or says the source is not recorded or possibly AI-generated, it shows the AI warning.

The Sheet must be published: **File → Share → Publish to web → Entire document → Web page**.

## Collections and the home page
`docs/collections.js` lists the collections shown on the home page. To add one: copy the template Sheet,
publish it, copy the spare entry in `collections.js`, fill in its name, published ID and three tab IDs, and
push that one file. Each collection keeps its own saved data in the browser.

## Publishing
GitHub Pages serves the `docs/` folder of `main`
(Settings → Pages → Deploy from branch → `main` → `/docs`). After changing `collections.js` or `live_data.js`, bump the
`?v=` number on their `<script>` lines in `index.html` and `player.html`, so browsers don't keep the old copy for ~10 minutes. Only the page code is in Git; the lyrics live in
the Sheet. Everything in a published Sheet is readable by anyone with its link.

## Running it locally
```
cd docs && python3 -m http.server 8001      # then open http://localhost:8001
```

## Tests
`sh src/check.sh` (needs `python3 -m venv .venv && .venv/bin/pip install openpyxl`, and Node). It checks the Sheet
reader and that it matches the old Python build, using `src/data/gg-template.xlsx` (an export of the Sheet; not in Git).
