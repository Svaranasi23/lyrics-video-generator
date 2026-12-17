/* Reads the standard template tabs (as CSV text) and returns the same data shape build.py produces.
   Works in the browser (window.LiveData) and in Node (module.exports) so it can be tested. */
(function (root) {
  "use strict";

  /** RFC 4180 CSV: quoted fields, doubled quotes, commas and newlines inside quotes. */
  function parseCSV(text) {
    const rows = []; let row = [], field = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  const cell = (v) => { const s = v == null ? "" : String(v).trim(); return s === "-" ? "" : s; };

  /** A song's id from song_no: a number (1, 2, 3.0), or a text id such as TY030 (letters, digits, - and _; kept in
      capitals, so ty030 and TY030 are the same song). */
  function songId(v, what) {
    const s = String(v == null ? "" : v).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return Math.trunc(parseFloat(s));
    if (/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(s)) return s.toUpperCase();
    throw new Error(`${what}: expected a number or an id like TY030 (letters, digits, - and _, starting with a letter or digit), got "${s}"`);
  }
  /** Song id order: numbers first, by value; then text ids, with the numbers inside them by value (TY2 before TY10). */
  function compareIds(a, b) {
    if (typeof a === "number" || typeof b === "number") return typeof a === typeof b ? a - b : typeof a === "number" ? -1 : 1;
    const pa = a.split(/(\d+)/), pb = b.split(/(\d+)/);
    for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
      if (pa[i] === pb[i]) continue;
      if (i % 2) { const d = parseInt(pa[i], 10) - parseInt(pb[i], 10); if (d) return d; }
      return pa[i] < pb[i] ? -1 : pa[i] > pb[i] ? 1 : 0;
    }
    return pa.length - pb.length;
  }
  function toInt(v, what) {
    const n = parseFloat(v);
    if (!isFinite(n)) throw new Error(`${what}: expected a number, got "${v}"`);
    return Math.trunc(n);
  }

  function ytId(url) {
    if (!url) return null;
    let u; try { u = new URL(url); } catch (e) { return null; }
    const host = u.hostname.toLowerCase(), parts = u.pathname.split("/").filter(Boolean); let vid = null;
    if (host.includes("youtu.be")) vid = parts[0];
    else if (host.includes("youtube.com") && !host.includes("music."))
      vid = u.searchParams.get("v") || (["shorts", "embed", "live", "v"].includes(parts[0]) ? parts[1] : null);
    if (!vid) return null;
    const t = u.searchParams.get("t") || "0";
    return { id: vid, start: parseInt(t.replace(/\D/g, "") || "0", 10) };
  }

  /** CSV text of one tab -> array of {header: value, _row}; fully blank rows skipped. */
  const norm = (h) => String(h == null ? "" : h).trim().toLowerCase().replace(/[\s-]+/g, "_");
  function rowsOf(csv) {
    const t = parseCSV(csv || "");
    if (!t.length) return [];
    const header = t[0].map(norm);
    const out = [];
    t.slice(1).forEach((r, i) => {
      const d = { _row: i + 2 };
      header.forEach((h, j) => { if (h) d[h] = r[j] == null ? "" : r[j]; });
      if (Object.keys(d).some((k) => k !== "_row" && cell(d[k]))) out.push(d);
    });
    return out;
  }

  // The verse code on a Lyrics row says what the row is: P1 pallavi, A1 anupallavi, C1 charanam, S1 sloka, D1 dhyana sloka.
  const LABELS = { P: { en: "P", te: "ప", dev: "प" }, A: { en: "A", te: "అ.ప", dev: "अ.प" }, C: { en: "C", te: "చ", dev: "च" },
    S: { en: "S", te: "శ్లో", dev: "श्लो" }, D: { en: "D", te: "ధ్యా", dev: "ध्या" } };
  /** "c2" -> {type: "C", num: "2"}; null for anything that is not a code. G is the old Ashtapadi code for a charanam. */
  function parseCode(v) {
    const m = /^([PACSDG])(\d+(?:\.\d+)?)?$/i.exec(String(v == null ? "" : v).trim());
    return m ? { type: m[1].toUpperCase(), num: m[2] || "" } : null;
  }
  /** What the page shows beside a verse, in the chosen script. An old G code shows its number only; other text shows as typed. */
  function verseLabel(v, script) {
    const c = parseCode(v);
    if (!c) return String(v == null ? "" : v);
    return c.type === "G" ? c.num : (LABELS[c.type][script] || LABELS[c.type].en) + c.num;
  }

  const WRITER_LABEL = { te: "రచన", dev: "रचना", en: "Writer" };
  /** The writer line for a song, or "" when there is no writer or the collection's name already names them. */
  function writerLine(writer, collection, script) {
    const words = (v) => " " + cell(v).toLowerCase().replace(/\./g, "").split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).join(" ") + " ";
    const w = words(writer);
    if (!w.trim() || words(collection).includes(w)) return "";
    return (WRITER_LABEL[script] || WRITER_LABEL.en) + ": " + cell(writer);
  }

  const RAGA_LABEL = { te: "రాగం", dev: "राग", en: "Raga" }, THALAM_LABEL = { te: "తాళం", dev: "ताल", en: "Thalam" };
  const METRE = [["chandas", { te: "ఛందస్సు", dev: "छन्द", en: "Chandas" }],
    ["syllables", { te: "పాదానికి అక్షరాలు", dev: "प्रति पाद अक्षर", en: "Syllables per pāda" }], ["yati", { te: "యతి", dev: "यति", en: "Yati" }]];
  /** "Chandas: … · Syllables per pāda: … · Yati: …" for a song; blank parts are left out, "" when all are. */
  function metreLine(song, script) {
    return METRE.filter(([k]) => cell(song && song[k])).map(([k, m]) => (m[script] || m.en) + ": " + cell(song[k])).join(" \u00b7 ");
  }
  /** "Raga: Varali · Thalam: Adi" for a song, or "" when it has neither. Either part may be missing. */
  function ragaLine(song, script) {
    const L = (m) => m[script] || m.en, parts = [];
    if (cell(song && song.raga)) parts.push(L(RAGA_LABEL) + ": " + cell(song.raga));
    if (cell(song && song.thalam)) parts.push(L(THALAM_LABEL) + ": " + cell(song.thalam));
    return parts.join(" \u00b7 ");
  }

  /** The Songs tab's meaning source, or "" when no real source is named (blank, "source not recorded", "possibly AI-generated"). */
  function meaningSource(v) {
    const s = cell(v);
    return /not recorded|unknown|possibly ai|^ai\b/i.test(s) ? "" : s;
  }
  /** Text split into plain and web-address pieces: [{text}, {url}, ...]. Punctuation after an address stays text. */
  function linkParts(text) {
    const out = [];
    String(text || "").split(/(https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]])/).forEach((x, i) => { if (x) out.push(i % 2 ? { url: x } : { text: x }); });
    return out;
  }

  /* ---------- chanting view: optional *_chant columns on the Lyrics tab, display only ---------- */
  // the line field each column fills, keyed like the original it stands in for (dev, te, en)
  const CHANT = { devC: "devanagari_chant", teC: "telugu_chant", enC: "transliteration_chant" };
  const hasChant = (lyricsCsv) => { const h = (parseCSV(lyricsCsv || "")[0] || []).map(norm); return Object.values(CHANT).some((c) => h.includes(c)); };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // a verse's closing number, "|| 2 ||" (pipes or dandas, digits of any script)
  const VERSE_NO = /(?:\|\||\u0965|\u0964\u0964)\s*\p{Nd}+(?:\.\p{Nd}+)*\s*(?:\|\||\u0965|\u0964\u0964)/gu;
  /** A chant cell as HTML, one line per line break. Its markers become empty elements that the page draws with CSS, so
      copying and find-in-page get the text without them: "-" break inside a compound; " \u00b7 " yati, the pause inside a
      line (one space is left between the words); "+" ending a line, sandhi undone there; "\u203f", a word split across
      two lines. */
  const MARKER_ONLY = /^[|\u0964\u0965\p{Nd}\u00b7\u203f+.\-]+$/u;  // verse closers, yati dots and ties: not a namam
  /** The counts in an optional `aksharas` cell ("4 4 3 5"), one per word of the chant text (spaces separate words; "-" stays inside
      a word), else null: a cell that does not match the words one for one is ignored, so a typo cannot break the page. */
  function aksharaCounts(text, counts) {
    const n = String(counts || "").split(/\s+/).filter(Boolean);
    if (!n.length || !n.every((x) => /^\d{1,3}$/.test(x))) return null;
    const words = String(text || "").split(/\s+/).filter((w) => w && !MARKER_ONLY.test(w));
    return words.length === n.length ? n.map(Number) : null;
  }
  function chantHtml(text, counts) {
    const mark = (c) => `<span class="${c}"></span>`;
    const ak = aksharaCounts(text, counts); let wi = 0;  // with counts, each word is wrapped so its number sits above it and it never breaks
    return String(text || "").split(/\r\n?|\n/).map((line) => {
      if (ak) line = line.replace(/\S+/g, (w) => (MARKER_ONLY.test(w) ? w : `\uE000${ak[wi++]}\uE001${w}\uE002`));
      const plus = /^(.*?)\s*\+\s*$/.exec(line);
      const html = esc(plus ? plus[1] : line).replace(/\s+\u00b7\s+/g, mark("yati") + " ")  // the dot stays with the word before it when a line wraps
        .replace(/-/g, mark("brk")).replace(/\u203f/g, mark("tie"))
        .replace(VERSE_NO, '<span class="vnum">$&</span>');  // never broken across two screen lines
      const out = ak ? html.replace(/\uE000(\d+)\uE001/g, '<span class="ak" data-n="$1">').replace(/\uE002/g, "</span>") : html;
      return plus ? out + mark("plus") : out;
    }).join("\n");
  }

  /** tabs = { songs, lyrics, videos } as CSV text. */
  function buildData(tabs, title) {
    const songs = new Map();
    for (const r of rowsOf(tabs.songs)) {
      const no = songId(r.song_no, `Songs row ${r._row} song_no`);
      const song = { no, title: cell(r.title), raga: cell(r.raga), thalam: cell(r.thalam || r.tala || r.thala), writer: cell(r.writer), sources: [], slokas: [], lines: [] };
      for (const k of ["chandas", "syllables", "yati"]) { const v = cell(r[k]); if (v) song[k] = v; }  // the metre, when the Sheet gives it
      const names = {};  // optional title_te, title_dev: the song list in that language
      for (const k of ["title_te", "title_dev"]) { const v = cell(r[k]); if (v) names[k] = v; }
      if (Object.keys(names).length) song.names = names;
      const src = meaningSource(r.meaning_source || r.meanings_source || r.meanings_src || r.meaning_src);
      if (src) song.meanSrc = src;
      const context = {};  // optional song_context (Telugu) and song_context_en: what the song is about
      for (const [k, h] of [["te", "song_context"], ["en", "song_context_en"]]) { const v = cell(r[h]); if (v) context[k] = v; }
      if (Object.keys(context).length) song.context = context;
      songs.set(no, song);
    }
    const verses = new Map();  // "song|verse" -> info, in the order verses first appear on the Lyrics tab
    for (const r of rowsOf(tabs.lyrics)) {
      const no = songId(r.song_no, `Lyrics row ${r._row} song_no`), verse = cell(r.verse);
      if (!songs.has(no)) throw new Error(`Lyrics row ${r._row}: song ${no} is not in the Songs tab`);
      const key = no + "|" + (verse ? verse.toUpperCase() : "#row" + r._row);  // with no verse, each row is its own section
      // A cell may hold several lines (Enter inside the cell); the page shows them as typed.
      const line = { dev: cell(r.devanagari), te: cell(r.telugu), en: cell(r.transliteration), tes: cell(r.telugu_phonetic) };
      for (const [k, h] of Object.entries(CHANT)) { const v = cell(r[h]); if (v) line[k] = v; }
      const counts = cell(r.aksharas); if (counts) line.ak = counts;  // optional: syllables of each word, shown above it in the chanting view
      if (!verses.has(key)) verses.set(key, { no, code: parseCode(verse) ? verse.toUpperCase() : verse, mean: {}, lines: [] });
      const info = verses.get(key);  // optional meaning_te / meaning_en, on the verse's first line row
      for (const k of ["te", "en"]) { const m = cell(r["meaning_" + k]); if (m && !info.mean[k]) info.mean[k] = m; }
      if (line.te) info.lines.push(line);  // Telugu is required; a row without it is ignored
    }
    // Slokas that share a song with a pallavi or charanam open it and are shown only on request. Otherwise they are the song.
    const typeOf = (info) => (parseCode(info.code) || {}).type;
    const hasBody = new Set([...verses.values()].filter((i) => ["P", "C", "G"].includes(typeOf(i)) && i.lines.length).map((i) => i.no));
    for (const info of verses.values()) {
      const opening = typeOf(info) === "S" && hasBody.has(info.no);
      const ls = info.lines;  // in the Sheet's row order
      ls.forEach((l, i) => {
        l.v = info.code;
        if (i === 0 && Object.keys(info.mean).length) l.mean = info.mean;
      });
      songs.get(info.no)[opening ? "slokas" : "lines"].push(...ls);
    }
    for (const r of rowsOf(tabs.videos)) {
      const no = songId(r.song_no, `Videos row ${r._row} song_no`);
      if (!songs.has(no)) throw new Error(`Videos row ${r._row}: song ${no} is not in the Songs tab`);
      const y = ytId(cell(r.youtube_url));
      if (!y) continue;  // blank or unrecognised link
      const start = cell(r.start_sec) ? toInt(r.start_sec, `Videos row ${r._row} start_sec`) : y.start;
      const end = cell(r.end_sec) ? toInt(r.end_sec, `Videos row ${r._row} end_sec`) : null;
      songs.get(no).sources.push({ label: cell(r.label) || "Video", id: y.id, start, end });
    }
    const data = { collection: title || "Collection", songs: [...songs.keys()].sort(compareIds).map((k) => songs.get(k)) };
    if (hasChant(tabs.lyrics)) data.chant = true;  // the page offers "Chanting view" only then
    return data;
  }

  /** Recordings added on this device -> rows in the Videos tab's column order. extraFor(song) returns [{label,id,start,end}]. */
  function addedVideoRows(songs, extraFor) {
    const clean = (v) => String(v == null ? "" : v).replace(/[\t\r\n]+/g, " ").trim();
    const rows = [];
    for (const s of songs) for (const v of extraFor(s) || [])
      rows.push([s.no, clean(v.label), "https://www.youtube.com/watch?v=" + v.id, v.start || 0, v.end == null ? "" : v.end]);
    return rows;
  }
  const toTSV = (rows) => rows.map((r) => r.join("\t")).join("\n");

  /** How many songs a Songs tab (CSV text) lists. Blank rows and repeated numbers are not counted; never throws. */
  function songCount(csv) { return new Set(rowsOf(csv).map((r) => cell(r.song_no)).filter(Boolean)).size; }

  /* ---------- favorites: {c: collection slug, n: song_no, title, title_te, title_dev}, saved on the device ---------- */
  const TITLES = ["title", "title_te", "title_dev"];
  const isSong = (f) => !!f && typeof f.c === "string" && /^[a-z0-9-]+$/i.test(f.c) && ((Number.isInteger(f.n) && f.n > 0) || (typeof f.n === "string" && /^[A-Z0-9][A-Z0-9_-]*$/.test(f.n)));
  const sameSong = (a, b) => a.c === b.c && a.n === b.n;
  /** The usable entries of a stored or shared list, each song once. */
  function cleanFavs(list) {
    const out = [];
    for (const f of Array.isArray(list) ? list : []) if (isSong(f) && !out.some((x) => sameSong(x, f))) out.push(f);
    return out;
  }
  function addFavs(list, more) { return cleanFavs(list.concat(more)); }
  function toggleFav(list, f) { return list.some((x) => sameSong(x, f)) ? list.filter((x) => !sameSong(x, f)) : addFavs(list, [f]); }
  /** For a share link: "slug.1.5~other.3". */
  function encodeFavs(list) {
    const by = new Map();
    for (const f of cleanFavs(list)) by.set(f.c, (by.get(f.c) || []).concat(f.n));
    return [...by].map(([c, ns]) => c + "." + ns.join(".")).join("~");
  }
  function decodeFavs(text) {
    const out = [];
    for (const part of String(text || "").split("~")) {
      const [c, ...ns] = part.split(".");
      for (const n of ns) if (/^\d+$/.test(n)) out.push({ c, n: Number(n) }); else if (/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(n)) out.push({ c, n: n.toUpperCase() });
    }
    return cleanFavs(out).slice(0, 300);
  }
  /** The songs a Songs tab (CSV text) lists, as [{n, title, title_te, title_dev}]. Never throws. */
  function songIndex(csv) {
    const id = (r) => { try { return songId(cell(r.song_no), ""); } catch { return null; } };
    return rowsOf(csv).filter((r) => cell(r.song_no) && id(r) != null).map((r) => ({ n: id(r), title: cell(r.title), title_te: cell(r.title_te), title_dev: cell(r.title_dev) }));
  }
  /** Where a favorite is now: the song with its number if a name still matches, else the song with that name
      (it was renumbered), else null (moved or removed). A favorite saved without names goes by number. */
  function findFav(fav, index) {
    const same = (s) => TITLES.some((k) => fav[k] && fav[k] === s[k]);
    const at = index.find((s) => s.n === fav.n);
    if (!TITLES.some((k) => fav[k])) return at || null;
    return (at && same(at) ? at : index.find(same)) || null;
  }

  /* ---------- search by song name ---------- */
  /** A name or query reduced for matching: case, spaces, punctuation and accents ignored, and for English letters the
      usual spelling differences (raama/rama, ee/i, oo/u, th/t, sh/s, w/v). Telugu ళ matches ల. */
  function searchKey(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().normalize("NFC")
      .replace(/ళ/g, "ల").replace(/[^\p{L}\p{M}\p{N}]+/gu, "")
      .replace(/ee/g, "i").replace(/oo/g, "u").replace(/w/g, "v").replace(/([bcdgjkpst])h/g, "$1").replace(/([a-z])\1+/g, "$1");
  }
  // 0: the name starts with q; 1: a later word does (q may run on into the next words); 2: inside one word; 3: no match.
  function matchRank(name, q) {
    const words = String(name || "").split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
    const at = words.findIndex((w, i) => searchKey(words.slice(i).join(" ")).startsWith(q));
    if (at >= 0) return at ? 1 : 0;
    return words.some((w) => searchKey(w).includes(q)) ? 2 : 3;
  }
  /** The songs of an index (see songIndex) whose English, Telugu or Devanagari name holds the query, best matches
      first (see matchRank), then by number. An empty query finds nothing. */
  function searchSongs(index, query) {
    const q = searchKey(query); if (!q) return [];
    const rank = (s) => Math.min(...TITLES.map((k) => matchRank(s[k], q)));
    return index.map((s) => [rank(s), s]).filter(([r]) => r < 3).sort((a, b) => a[0] - b[0] || compareIds(a[1].n, b[1].n)).map(([, s]) => s);
  }

  /** The collection a page shows: the one named by slug, else the first. */
  function pickCollection(list, slug) { return list.find((c) => c.slug === slug) || list[0] || null; }
  /** Prefix for a collection's saved data. Jayadeva, the original collection, keeps the empty prefix wherever it is listed. */
  function storageNS(list, c) { return !c || c.slug === "jayadeva-ashtapadi" ? "" : c.slug + ":"; }

  /** The meaning to show for the chosen script: Telugu shows meaning_te, English (and Devanagari) show meaning_en.
      If that one is blank the other is shown, so a meaning is never hidden. */
  function pickMeaning(mean, script) {
    const order = script === "te" ? ["te", "en"] : ["en", "te"];
    const k = order.find((x) => mean && mean[x]);
    return k ? { lang: k, text: mean[k] } : null;
  }

  /** The song dropdown in the chosen script: the song name only, sorted by name, then number.
      Numbers inside a name count by value (2 before 11), and a name that starts with a number comes before names that start with letters.
      A blank Telugu or Devanagari name falls back to the Sheet's title. */
  function songList(songs, script) {
    const name = (s) => (s.names && s.names["title_" + script]) || s.title || "";
    const locale = script === "te" ? "te" : script === "dev" ? "hi" : "en";
    return songs.map((s) => ({ song: s, label: name(s) }))
      .sort((a, b) => a.label.localeCompare(b.label, locale, { numeric: true }) || compareIds(a.song.no, b.song.no));
  }

  /** Which scripts have any text, so the page can hide the ones a collection doesn't have. */
  function scriptsIn(songs) {
    const has = { te: false, dev: false, en: false, tes: false };
    for (const s of songs) for (const l of s.lines.concat(s.slokas)) for (const k of Object.keys(has)) if (l[k]) has[k] = true;
    return has;
  }

  /* ---------- singers, from the recording labels on the Videos tabs ---------- */
  const SINGER_ALIASES = {  // "other spelling": "the name to show"
    "Bala Murali Krishna": "M. Balamuralikrishna", "R. Shobha Raju": "Shobha Raju", "P.Sussela": "P. Susheela",
    "Semmangudi": "Semmangudi Srinivasa Iyer", "Parupalli Sri Ranganath": "Parupalli Ranganath",
  };
  // not singers: broadcasters, filler words and YouTube channel names
  const NOT_SINGERS = /^(AIR|SVBC|TTD)\b|^(video|group|others?|family|disciples|sister|team|party|.*children)$|@|\b(music|devotional|channel|songs|creations|studio|tv|series|phalam|keerthanalu|bhakthi|bhakti)\b|lingalatv|[\u0C00-\u0C7F]/i;
  /** The singers named in one label: notes in brackets and "& group" dropped, joint recordings split. */
  function singerNames(label) {
    const plain = String(label || "").replace(/\([^)]*\)?|\[[^\]]*\]?| [—|].*$/g, " ");
    return [...new Set(plain.split(/\s*(?:,|&|\band\b)\s*/i)
      .map((x) => x.replace(/^\s*Dr\.?\s+/i, "").replace(/\s+/g, " ").trim())
      .filter((x) => x && !NOT_SINGERS.test(x))
      .map((x) => SINGER_ALIASES[x] || x))];
  }
  /** A collection's songs with their recording labels, from its Songs and Videos tabs. */
  function singerSongs(songsCsv, videosCsv) {
    const songs = songIndex(songsCsv).map((s) => ({ ...s, labels: [] })), byNo = new Map(songs.map((s) => [s.n, s]));
    for (const r of rowsOf(videosCsv)) {
      let no; try { no = songId(cell(r.song_no), ""); } catch { continue; }
      if (byNo.has(no) && ytId(cell(r.youtube_url))) byNo.get(no).labels.push(cell(r.label));
    }
    return songs;
  }
  /** Every singer with their songs, most songs first. cols: [{ c: slug, songs: [{n, titles, labels}] }]. */
  function singerList(cols) {
    const all = new Map();
    for (const { c, songs } of cols) for (const s of songs) for (const name of new Set(s.labels.flatMap(singerNames))) {
      const key = searchKey(name);
      if (!all.has(key)) all.set(key, { key, spellings: new Map(), songs: new Map() });
      const e = all.get(key);
      e.spellings.set(name, (e.spellings.get(name) || 0) + 1);
      e.songs.set(`${c}.${s.n}`, { c, n: s.n, title: s.title, title_te: s.title_te, title_dev: s.title_dev });
    }
    return [...all.values()].map((e) => ({ key: e.key, name: [...e.spellings].sort((a, b) => b[1] - a[1])[0][0], songs: [...e.songs.values()] }))
      .sort((a, b) => b.songs.length - a.songs.length || a.name.localeCompare(b.name));
  }
  /** Which of a song's recordings is by this singer: its position, or -1. */
  const singerSource = (sources, key) => sources.findIndex((s) => singerNames(s.label).some((n) => searchKey(n) === key));

  const api = { singerNames, singerSongs, singerList, singerSource, aksharaCounts, parseCSV, rowsOf, buildData, songId, compareIds, ytId, addedVideoRows, toTSV, pickCollection, storageNS, scriptsIn, pickMeaning, songList, parseCode, verseLabel, meaningSource, linkParts, writerLine, ragaLine, songCount, cleanFavs, addFavs, toggleFav, encodeFavs, decodeFavs, songIndex, findFav, searchKey, searchSongs, chantHtml, metreLine };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.LiveData = api;
})(typeof window !== "undefined" ? window : globalThis);
