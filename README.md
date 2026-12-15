# Sing Along

A small web page for learning songs: it plays a recording from YouTube and shows the lyrics underneath, in Telugu,
Devanagari or English, with meanings where available. It works on a phone and on a computer.

Each collection of songs is one Google Sheet, read **live** by the page. Changing a song, a video or a meaning never
needs a rebuild or a push: edit the Sheet, then refresh the page.

## Collections
Jayadeva Ashtapadi, Lalitha Sangeetham, Annamayya Songs, Harathi Songs, Sthotralu, Narayaneeyam, Bhajans, Ramadasu, Tyagaraja, Shyama Sastri, Muthuswami Dikshitar and Mooka Panchasati.
The list is in `docs/collections.js`; the page shows them in that order.

## Using the page
- Pick a collection on the home page, or with **⇄ Collections** on the player.
- Pick a **song**, a **recording** and a **language** at the top.
- Tap **ⓘ** beside a verse to open its meaning; tap anywhere else to close it. **All meanings** keeps them all open.
- **Opening slokas** shows the slokas before a song, where it has them.
- **Word breaks** and **Transliteration** appear when the song has that text.
- **Lyrics only** switches the video off; **Show video** brings it back. A song without lyrics always shows its video,
  and the button reads **No lyrics** (greyed, dashed).
- **Other YouTube link…** in the recording list adds a recording on that device only. To keep it for good, press
  **Copy added videos** and paste the rows under the last row of the Sheet's **Videos** tab.
- **☆** adds the song to your favorites (★). **★ Favorites**, first in the collections list, shows them from every
  collection. They are saved in that browser on that device only. **Share list** makes a link; whoever opens it can add
  the songs to their own favorites. A favorite follows its song if it is renumbered (matched by name); if neither
  fits it shows "moved or removed".
- **🔍** searches song names in English letters or Telugu (small spelling differences are forgiven), showing this
  collection's matches first, then the others'. Names only, not lyrics. In the song list each name starts with •.
- On a phone the top strip shows **Sing Along** and **Refresh** (reload the latest Sheet). The line under it has **☆**, **🔍**, **⇄** (collections) and **⚙**, a small menu with speed,
  word breaks, transliteration, opening slokas, all meanings and text size, as far as the song has them (tap outside to
  close). **Lyrics only** sits beside the pickers. **Copy added videos** is on desktop only.

## The Sheet (one per collection)
| Tab | One row is |
|---|---|
| Songs | a song |
| Lyrics | one verse, or one line of a verse |
| Videos | one recording of a song |

Other tabs (such as Read me) are ignored by the page. Columns are found by their header names.

### Songs
| Column | Use |
|---|---|
| `song_no` | required; links the three tabs. A number (1, 2, 3) or a text id such as `TY030` (letters, digits, `-` and `_`, no spaces; capitals and small letters count as the same). Songs list numbers first, then text ids in order (TY2 before TY10) |
| `title` | song name in English |
| `title_te`, `title_dev` | optional: song name in Telugu or Devanagari, used in the song list |
| `raga`, `Thalam` | optional: shown together as "Raga: … · Thalam: …" under the writer, above the first verse |
| `writer` | optional: shown above the first verse, unless the collection's name already includes it |
| `Meaning source` or `Meanings_src` | optional: where the meanings came from |
| `Song_Context`, `Song_Context_en` | optional: what the song is about, in Telugu and English; shown above the first verse |

### Lyrics
| Column | Use |
|---|---|
| `song_no` | the song |
| `verse` | verse code (below) |
| `telugu` | required: a row without it is not shown |
| `devanagari`, `transliteration` | optional |
| `telugu_phonetic` | optional: Telugu with word breaks |
| `meaning_te`, `meaning_en` | optional: typed once, on the verse's first row |

A cell may hold several lines (press Enter inside the cell); the page shows them as typed.

### Chanting view (optional)
Three more Lyrics columns, `devanagari_chant`, `telugu_chant` and `transliteration_chant` (found by header), hold the same
verses laid out for chanting. A collection whose Lyrics tab has them gets a "Chanting view" button in Display settings
(⚙ on a phone), off by default and remembered per collection. A blank chant cell shows the original. Search, meanings and
bookmarks always use the original columns. Markers inside a chant cell (drawn by CSS, so copied text comes without them):
- `-` a break between parts of a compound word.
- ` · ` yati, the pause inside a line.
- `+` at the end of a line: the sandhi was undone at this line break. Visarga sandhi is the exception: the page shows its
  sound again (रजो, शक्तिस्, शिरश्, स्रजोर्) with no `+`, reading it from the original columns. The Sheet is not changed.
- `‿` at the end of one line and the start of the next: one word split across the two lines.

Optional Songs columns `chandas`, `syllables` and `yati` are shown above the first verse; blank ones are left out.

### Verse codes
The Sheet holds only the code; the page translates the label.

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
- Lines show in the Sheet's row order, so insert a new line where it belongs.

### Meanings
The page shows the meaning in the chosen language: Telugu shows `meaning_te`; English and Devanagari show
`meaning_en`. If that one is blank, the other is shown. Under the lyrics of a song with meanings, the page shows its
meaning source (web addresses become links). If the source is blank, or says it is not recorded, unknown or possibly
AI-generated, the page shows a warning that most meanings are AI-generated.

### Videos
| Column | Use |
|---|---|
| `song_no` | the song |
| `label` | what the recording list shows, such as the singer |
| `youtube_url` | a YouTube link (watch, youtu.be, Shorts, embed or live) |
| `start_sec`, `end_sec` | optional: one chapter of a longer video |

Some videos don't allow playing inside other pages; the page then offers a link to watch on YouTube.

## Adding a collection
1. Copy an existing Sheet and replace its rows.
2. Publish it: **File → Share → Publish to web → Entire document → Web page**.
3. Copy an entry in `docs/collections.js` and fill in its name, published ID and the three tab IDs (`#gid=` in each
   tab's address). Renaming a tab keeps its ID; deleting and recreating it does not.
4. Bump the `?v=` number (below), commit and push.

Everything in a published Sheet is readable by anyone with its link. Each collection keeps its own saved data in
the browser.

## Publishing the page
GitHub Pages serves the `docs/` folder of `main`. After changing `collections.js` or `live_data.js`, bump the `?v=`
number on their `<script>` lines in `index.html` and `player.html`, so browsers don't keep an old copy.
Only the page code is in Git; the songs live in the Sheets.

## Running locally
```
cd docs && python3 -m http.server 8001      # then open http://localhost:8001
```

## Tests
`sh src/check.sh` (needs Node, and `python3 -m venv .venv && .venv/bin/pip install openpyxl`). It tests the Sheet
reader and compares it with the older Python build, using `src/data/gg-template.xlsx` (a Sheet export; not in Git).
