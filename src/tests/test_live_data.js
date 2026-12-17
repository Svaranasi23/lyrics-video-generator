// Unit tests for docs/live_data.js. Run: node tests/test_live_data.js
const assert = require("assert");
const { parseCSV, buildData, ytId, addedVideoRows, toTSV, pickCollection, storageNS, scriptsIn, pickMeaning, songList, verseLabel, meaningSource, linkParts, writerLine, ragaLine, songCount, cleanFavs, addFavs, toggleFav, encodeFavs, decodeFavs, songIndex, findFav, searchKey, searchSongs } = require("../../docs/live_data.js");

let fails = 0;
function check(name, fn) {
  try { fn(); console.log("PASS " + name); } catch (e) { fails++; console.log("FAIL " + name + "  " + e.message); }
}

check("csv: plain rows", () => assert.deepStrictEqual(parseCSV("a,b\n1,2\n"), [["a", "b"], ["1", "2"]]));
check("csv: quotes, commas, doubled quotes, newline in a cell", () =>
  assert.deepStrictEqual(parseCSV('a,b\n"x, y","say ""hi""\nline2"\n'), [["a", "b"], ["x, y", 'say "hi"\nline2']]));
check("csv: CRLF and no trailing newline", () => assert.deepStrictEqual(parseCSV("a,b\r\n1,2"), [["a", "b"], ["1", "2"]]));
check("csv: Telugu and empty cells kept", () => assert.deepStrictEqual(parseCSV("t,u\nకేశవ,\n"), [["t", "u"], ["కేశవ", ""]]));
check("youtube ids", () => {
  assert.deepStrictEqual(ytId("https://www.youtube.com/watch?v=abc&list=RDabc&start_radio=1"), { id: "abc", start: 0 });
  assert.deepStrictEqual(ytId("https://youtu.be/xyz?t=5"), { id: "xyz", start: 5 });
  assert.strictEqual(ytId(""), null);
  assert.strictEqual(ytId("not a url"), null);
});

const T = {
  songs: "song_no,title,raga,writer\n1,Alpha,Todi,Jayadeva\n2,Beta,,\n",
  lyrics: "song_no,verse,devanagari,telugu,transliteration,telugu_phonetic,meaning_te,meaning_en\n" +
    "1,C1,d1,t1,e1,p1,అర్థం,meaning one\n1,C1,d2,t2,e2,p2,,\n1,S1.1,ds,ts,es,ps,,\n1,C2,d3,t3,e3,p3,-,\n1,C2,,,,,,\n",
  videos: "song_no,label,youtube_url,start_sec,end_sec\n1,Final,https://www.youtube.com/watch?v=abc123,,\n" +
    "1,Chapter,https://www.youtube.com/watch?v=zzz999&t=30,,120\n1,Blank,,,\n2,Short,https://youtu.be/xyz?t=5,7,\n",
};
const d = buildData(T, "Test");
const [s1, s2] = d.songs;
check("lines keep the Sheet's row order", () => assert.deepStrictEqual(s1.lines.slice(0, 2).map((l) => l.te), ["t1", "t2"]));
check("sloka separate, blank-Telugu row ignored", () => { assert.deepStrictEqual(s1.slokas.map((l) => l.te), ["ts"]); assert.strictEqual(s1.lines.length, 3); });
check("verse codes kept", () => { assert.strictEqual(s1.lines[0].v, "C1"); assert.strictEqual(s1.slokas[0].v, "S1.1"); });
check("verse labels follow the script", () => {
  const all = (v) => ["en", "te", "dev"].map((x) => verseLabel(v, x));
  assert.deepStrictEqual(all("P1"), ["P1", "ప1", "प1"]);
  assert.deepStrictEqual(all("A1"), ["A1", "అ.ప1", "अ.प1"]);
  assert.deepStrictEqual(all("c2"), ["C2", "చ2", "च2"]);
  assert.deepStrictEqual(all("S1.1"), ["S1.1", "శ్లో1.1", "श्लो1.1"]);
  assert.deepStrictEqual(all("D3"), ["D3", "ధ్యా3", "ध्या3"]);
  assert.deepStrictEqual(all("G4"), ["4", "4", "4"]);  // old Ashtapadi code
  assert.deepStrictEqual(all("V1"), ["V1", "V1", "V1"]);
  assert.strictEqual(verseLabel("", "te"), "");
});
check("a song of slokas (and dhyana slokas) shows them as its lyrics", () => {
  const b = buildData({ ...T, lyrics: T.lyrics + "2,D1,,one,,,,\n2,S1,,two,,,,\n" }, "Test").songs[1];
  assert.deepStrictEqual(b.lines.map((l) => [l.te, l.v]), [["one", "D1"], ["two", "S1"]]);
  assert.deepStrictEqual(b.slokas, []);
});
check("opening slokas: hidden beside a pallavi or charanam; old G still counts", () => {
  for (const verse of ["P1", "C1", "G1"]) {
    const s = buildData({ songs: "song_no,title\n1,A\n", lyrics: `song_no,verse,telugu\n1,S1,s\n1,${verse},body\n` }, "T").songs[0];
    assert.deepStrictEqual([s.slokas.map((l) => l.te), s.lines.map((l) => l.te)], [["s"], ["body"]]);
  }
});
check("meaning on first line only; blank and '-' publish nothing", () => {
  assert.deepStrictEqual(s1.lines[0].mean, { te: "అర్థం", en: "meaning one" });
  assert.ok(!("mean" in s1.lines[1]) && !("mean" in s1.lines[2]) && !("mean" in s1.slokas[0]));
});
check("videos: several, blank link skipped, start/end rules", () => {
  assert.deepStrictEqual(s1.sources.map((x) => x.label), ["Final", "Chapter"]);
  assert.strictEqual(s1.sources[1].start, 30); assert.strictEqual(s1.sources[1].end, 120); assert.strictEqual(s2.sources[0].start, 7);
});
check("raga and thalam line: both, one, none, per script", () => {
  const L = ragaLine;
  assert.strictEqual(L({ raga: "Varali", thalam: "Adi" }, "en"), "Raga: Varali \u00b7 Thalam: Adi");
  assert.strictEqual(L({ raga: "Varali", thalam: "" }, "te"), "రాగం: Varali");
  assert.strictEqual(L({ raga: "", thalam: "Adi" }, "dev"), "ताल: Adi");
  assert.strictEqual(L({ raga: "", thalam: "" }, "en"), "");
  const d = buildData({ songs: "song_no,title,raga,Thalam\n1,A,Todi,Rupakam\n", lyrics: "song_no,verse,line_no,telugu\n", videos: "song_no,url\n" }, "X");
  assert.strictEqual(d.songs.get ? d.songs.get(1).thalam : d.songs[0].thalam, "Rupakam");
});
check("song with no lines kept; raga blank; writer read", () => { assert.deepStrictEqual(s2.lines, []); assert.strictEqual(s2.raga, ""); assert.strictEqual(s1.writer, "Jayadeva"); assert.strictEqual(s2.writer, ""); });

const bad = (patch, text) => () => assert.throws(() => buildData({ ...T, ...patch }), (e) => e.message.includes(text));
check("a Verses tab is ignored, and a stray row with no Telugu does no harm", () => {
  const x = buildData({ ...T, verses: "song_no,verse,kind\n9,Z,sloka\n", lyrics: T.lyrics + "2,G9,,,,,,,\n" }, "Test");
  assert.deepStrictEqual(x.songs[0], s1); assert.deepStrictEqual(x.songs[1].lines, []);
});
check("error: video for unknown song", bad({ videos: "song_no,label,youtube_url\n9,x,https://youtu.be/a\n" }, "song 9"));
check("error: TBD in start_sec names the row", bad({ videos: "song_no,label,youtube_url,start_sec,end_sec\n2,x,https://youtu.be/a,TBD,TBD\n" }, "Videos row 2"));

const extras = { 2: [{ label: "Tab\there\nnewline", id: "abc", start: 90, end: null }], 5: [{ label: "Practice", id: "zzz", start: 0, end: 200 }] };
const rows = addedVideoRows([{ no: 1 }, { no: 2 }, { no: 5 }], (x) => extras[x.no]);
check("added videos: rows in Videos-tab column order", () => assert.deepStrictEqual(rows, [
  [2, "Tab here newline", "https://www.youtube.com/watch?v=abc", 90, ""], [5, "Practice", "https://www.youtube.com/watch?v=zzz", 0, 200]]));
check("added videos: songs with none give no rows; TSV pastes as columns", () => {
  assert.deepStrictEqual(addedVideoRows([{ no: 1 }], () => undefined), []);
  assert.strictEqual(toTSV(rows), "2\tTab here newline\thttps://www.youtube.com/watch?v=abc\t90\t\n5\tPractice\thttps://www.youtube.com/watch?v=zzz\t0\t200");
});

// A looser sheet, like "Traditional songs": no Verses tab, capitalised headers, only Telugu, sections labelled P1/C1.
const L2 = {
  songs: "Song_No,Title,Raga\n1,Aarti,\n2,Mangalam,Sindhu Bhairavi\n",
 
  lyrics: 'song_no,verse,DEVANAGARI,Telugu,transliteration,telugu_phonetic\n' +
    '1,P1,,"line a\nline b",,\n1,C1,,"line c",,\n2,c1,,"line d\nline e\nline f",,\n1,C2,,"line g",,\n',
  videos: "song_no,label,youtube_url,start_sec,end_sec\n1,Short,https://youtube.com/shorts/ABC123?si=xyz,0,\n2,Embed,https://www.youtube.com/embed/EMB456,,\n",
};
const d2 = buildData(L2, "T");
check("loose sheet: capitalised headers work", () => {
  assert.strictEqual(d2.songs.length, 2);
  assert.deepStrictEqual(d2.songs[0].lines.map((l) => l.te), ["line a\nline b", "line c", "line g"]);
});
check("loose sheet: P1/C1 codes (upper-cased), cell line breaks kept, sheet order", () => {
  assert.deepStrictEqual(d2.songs[0].lines.map((l) => l.v), ["P1", "C1", "C2"]);
  assert.strictEqual(d2.songs[1].lines[0].te, "line d\nline e\nline f");
  assert.strictEqual(d2.songs[1].lines[0].v, "C1");
});
check("a verse's rows are grouped in row order; a leftover line_no column is ignored", () => {
  const d = buildData({ songs: "song_no,title\n1,A\n", lyrics: "song_no,verse,line_no,telugu\n1,V1,2,one\n1,C1,x,three\n1,V1,1,two\n1,,P9,bare\n", videos: "" }, "T");
  assert.deepStrictEqual(d.songs[0].lines.map((l) => [l.te, l.v]), [["one", "V1"], ["two", "V1"], ["three", "C1"], ["bare", ""]]);
});
check("loose sheet: missing videos tab is fine; line for an unknown song errors", () => {
  assert.deepStrictEqual(buildData({ songs: "song_no,title\n1,A\n", lyrics: "", videos: undefined }, "T").songs[0].sources, []);
  assert.throws(() => buildData({ songs: "song_no,title\n1,A\n", lyrics: "song_no,telugu\n9,x\n" }, "T"), (e) => e.message.includes("song 9"));
});
check("youtube: Shorts and embed links", () => {
  assert.deepStrictEqual(d2.songs[0].sources.map((x) => x.id), ["ABC123"]);
  assert.deepStrictEqual(d2.songs[1].sources.map((x) => x.id), ["EMB456"]);
  assert.strictEqual(ytId("https://www.youtube.com/live/LIVE789").id, "LIVE789");
});
check("scripts: only the ones with text are reported", () => {
  assert.deepStrictEqual(scriptsIn(d2.songs), { te: true, dev: false, en: false, tes: false });
  assert.deepStrictEqual(scriptsIn(d.songs), { te: true, dev: true, en: true, tes: true });
});

check("meanings on a verse code or a row with no code", () => {
  const d = buildData({ songs: "song_no,title\n1,A\n", videos: "",
    lyrics: 'song_no,verse,telugu,meaning_te,meaning_en\n1,P1,"a\nb",,Pallavi meaning\n1,,c,అర్థం,\n1,C2,d,,\n' }, "T");
  const ls = d.songs[0].lines;
  assert.deepStrictEqual(ls[0].mean, { en: "Pallavi meaning" });
  assert.deepStrictEqual(ls[1].mean, { te: "అర్థం" });
  assert.ok(!("mean" in ls[2]));
});

check("meaning follows the script: Telugu -> te, English/Devanagari -> en, with a fallback", () => {
  const both = { te: "తె", en: "En" };
  assert.deepStrictEqual(pickMeaning(both, "te"), { lang: "te", text: "తె" });
  assert.deepStrictEqual(pickMeaning(both, "en"), { lang: "en", text: "En" });
  assert.deepStrictEqual(pickMeaning(both, "dev"), { lang: "en", text: "En" });
  assert.deepStrictEqual(pickMeaning({ en: "En" }, "te"), { lang: "en", text: "En" });   // no Telugu: show English
  assert.deepStrictEqual(pickMeaning({ te: "తె" }, "en"), { lang: "te", text: "తె" });   // no English: show Telugu
  assert.strictEqual(pickMeaning({}, "te"), null);
  assert.strictEqual(pickMeaning(undefined, "en"), null);
});

const COLS = [{ slug: "gita-govindam", title: "G" }, { slug: "kirtanas", title: "K" }];
check("collections: pick by slug, default first, unknown falls back", () => {
  assert.strictEqual(pickCollection(COLS, "kirtanas").title, "K");
  assert.strictEqual(pickCollection(COLS, null).title, "G");
  assert.strictEqual(pickCollection(COLS, "nope").title, "G");
  assert.strictEqual(pickCollection([], "x"), null);
});
check("collections: Jayadeva keeps old storage keys wherever listed, others get a prefix", () => {
  assert.strictEqual(storageNS(COLS, { slug: "jayadeva-ashtapadi" }), "");
  assert.strictEqual(storageNS(COLS, COLS[1]), "kirtanas:");
  assert.strictEqual(storageNS([], null), "");
});

const named = () => buildData({ videos: "", lyrics: "song_no,telugu\n1,x\n2,y\n",
  songs: "song_no,title,writer,title_te,writer_te\n1,Alpha,Zed,హ,అ\n2,Beta,Abe,క,హ\n3,Gamma,,,\n" }, "T").songs;
const labelsOf = (script) => songList(named(), script).map((x) => x.label);
check("song list: names only, sorted by name (no writer, raga or notes)", () =>
  assert.deepStrictEqual(labelsOf("en"), ["Alpha", "Beta", "Gamma"]));
check("song list: Telugu names, sorted in Telugu; a blank one stays in English", () =>
  assert.deepStrictEqual(labelsOf("te"), ["Gamma", "క", "హ"].sort((a, b) => a.localeCompare(b, "te"))));
check("song list: no Devanagari column -> same as English", () => assert.deepStrictEqual(labelsOf("dev"), labelsOf("en")));

const numbered = (titles, tes) => songList(buildData({ videos: "", lyrics: "",
  songs: "song_no,title,title_te\n" + titles.map((t, i) => `${i + 1},${t},${tes ? tes[i] : ""}`).join("\n") + "\n" }, "T").songs, tes ? "te" : "en").map((x) => x.label);
check("song list: numbered names sort by number (2 before 11), not as text", () =>
  assert.deepStrictEqual(numbered(["10. Ten", "2. Two", "1. One", "11. Eleven", "Alpha", "3. Three"]),
    ["1. One", "2. Two", "3. Three", "10. Ten", "11. Eleven", "Alpha"]));
check("song list: numbers in Telugu names sort by number too", () =>
  assert.deepStrictEqual(numbered(["a", "b", "c"], ["12. క", "2. ఖ", "1. గ"]), ["1. గ", "2. ఖ", "12. క"]));
check("song list: numbers inside a name (Song 2, Song 10) sort by value", () =>
  assert.deepStrictEqual(numbered(["Song 10", "Song 2", "Song 1"]), ["Song 1", "Song 2", "Song 10"]));

check("meaning source: read from either column name; kept only when a source is named", () => {
  for (const head of ["Meaning source", "Meanings_src"]) {
    const s = buildData({ songs: `song_no,title,${head}\n1,A,"Some Book (1916). https://example.org/x"\n2,B,Double check – source not recorded; possibly AI-generated\n3,C,-\n`, lyrics: "", videos: "" }, "T").songs;
    assert.deepStrictEqual(s.map((x) => x.meanSrc), ["Some Book (1916). https://example.org/x", undefined, undefined]);
  }
  assert.strictEqual(meaningSource("Not recorded"), "");
  assert.strictEqual(meaningSource("AI-generated"), "");
  assert.strictEqual(meaningSource("Vavilla (1929). English: Claude's translation."), "Vavilla (1929). English: Claude's translation.");
});
check("links: web addresses split out, closing punctuation stays text", () => {
  assert.deepStrictEqual(linkParts("see (1877; https://archive.org/details/in.ernet.2015.1), p. 5"),
    [{ text: "see (1877; " }, { url: "https://archive.org/details/in.ernet.2015.1" }, { text: "), p. 5" }]);
  assert.deepStrictEqual(linkParts("no link"), [{ text: "no link" }]);
});

check("song context: both languages read, blank ones left out, picked by script", () => {
  const s = buildData({ songs: "song_no,title,Song_Context,Song_Context_en\n1,A,నేపథ్యం,Background\n2,B,,Only English\n3,C,-,\n", lyrics: "", videos: "" }, "T").songs;
  assert.deepStrictEqual(s.map((x) => x.context), [{ te: "నేపథ్యం", en: "Background" }, { en: "Only English" }, undefined]);
  assert.strictEqual(pickMeaning(s[0].context, "dev").text, "Background");
  assert.strictEqual(pickMeaning(s[1].context, "te").text, "Only English");
});

check("writer line: shown unless the collection's name already has the writer", () => {
  assert.strictEqual(writerLine("Annamayya", "Annamayya Songs", "en"), "");
  assert.strictEqual(writerLine("jayadeva", "Jayadeva Ashtapadi", "te"), "");
  assert.strictEqual(writerLine("S.P. Balasubrahmanyam", "SP Balasubrahmanyam - Private Songs", "en"), "");
  assert.strictEqual(writerLine("Peda Tirumalacharya", "Annamayya Songs", "en"), "Writer: Peda Tirumalacharya");
  assert.strictEqual(writerLine("Devulapalli", "Lalitha Sangeetham", "te"), "రచన: Devulapalli");
  assert.strictEqual(writerLine("Anna", "Annamayya Songs", "dev"), "रचना: Anna");
  for (const blank of ["", "-", undefined]) assert.strictEqual(writerLine(blank, "Harathi Songs", "en"), "");
});

check("song count: numbered rows only, repeats once, never throws", () => {
  assert.strictEqual(songCount("song_no,title\n1,A\n2,B\n,\n2,again\n,no number\n"), 2);
  for (const bad of ["", undefined, "song_no,title", "<html>not a sheet</html>"]) assert.strictEqual(songCount(bad), 0);
});

check("favorites: add, remove, no repeats, junk dropped", () => {
  const a = { c: "x", n: 1 }, b = { c: "y", n: 1 };
  assert.deepStrictEqual(toggleFav([], a), [a]);
  assert.deepStrictEqual(toggleFav([a, b], { c: "x", n: 1 }), [b]);
  assert.deepStrictEqual(addFavs([a], [{ c: "x", n: 1 }, b]), [a, b]);
  assert.deepStrictEqual(cleanFavs([a, null, { c: "x" }, { c: "<b>", n: 1 }, { c: "x", n: 0 }, a]), [a]);
  assert.deepStrictEqual(cleanFavs("nonsense"), []);
});

check("favorites: share link round trip", () => {
  const list = [{ c: "jayadeva-ashtapadi", n: 5, title: "t" }, { c: "narayaneeyam", n: 1 }, { c: "jayadeva-ashtapadi", n: 12 }];
  assert.strictEqual(encodeFavs(list), "jayadeva-ashtapadi.5.12~narayaneeyam.1");
  assert.deepStrictEqual(decodeFavs(encodeFavs(list)), [{ c: "jayadeva-ashtapadi", n: 5 }, { c: "jayadeva-ashtapadi", n: 12 }, { c: "narayaneeyam", n: 1 }]);
  assert.deepStrictEqual(decodeFavs("a.2.2.x.-1~<s>.3~~b"), [{ c: "a", n: 2 }, { c: "a", n: "X" }]);  // x is a text id; -1 is not
  assert.deepStrictEqual(decodeFavs(undefined), []);
});

check("favorites: follow a renamed or renumbered song, else report it gone", () => {
  const index = songIndex("song_no,title,title_te\n1,One,ఒకటి\n2,Two,రెండు\n,,\nx y,bad,\n");
  assert.strictEqual(index.length, 2);
  assert.strictEqual(findFav({ n: 1, title: "One" }, index).n, 1);
  assert.strictEqual(findFav({ n: 1, title: "Old name", title_te: "ఒకటి" }, index).n, 1);
  assert.strictEqual(findFav({ n: 1, title: "Two" }, index).n, 2);
  assert.strictEqual(findFav({ n: 1, title: "Three" }, index), null);
  assert.strictEqual(findFav({ n: 2 }, index).title, "Two");
  assert.strictEqual(findFav({ n: 9 }, index), null);
});

check("search: forgives spelling, spaces and case, in any script", () => {
  const index = songIndex("song_no,title,title_te,title_dev\n1,Sri Ramachandra,శ్రీ రామచంద్ర,श्री रामचंद्र\n2,Raama Nannu Brovara,రామ నన్ను బ్రోవరా,\n3,Pralaya Payodhi Jale,ప్రళయ పయోధి జలే,\n");
  const found = (q) => searchSongs(index, q).map((s) => s.n);
  assert.deepStrictEqual(found("rama"), [2, 1]);
  assert.deepStrictEqual(found("Shree Rama Chandra"), [1]);
  assert.deepStrictEqual(found("రామ"), [2, 1]);
  assert.deepStrictEqual(found("ప్రలయ"), [3]);
  assert.deepStrictEqual(found("रामचंद्र"), [1]);
  assert.deepStrictEqual(found("payodi"), [3]);
  for (const none of ["", "  ", "...", "zzz", undefined]) assert.deepStrictEqual(found(none), []);
  assert.notStrictEqual(searchKey("రమ"), searchKey("రామ"));
  const two = songIndex("song_no,title\n1,Chandrasekharam Asraye\n2,Samudita Madane Ramani\n3,Sri Ramachandra\n4,Rama Rama\n5,Abhirama\n");
  assert.deepStrictEqual(searchSongs(two, "rama").map((s) => s.n), [4, 2, 3, 5]);
  assert.deepStrictEqual(searchSongs(two, "ramachandra").map((s) => s.n), [3]);
});

check("text song ids (TY030): accepted, capitals, numbers first then natural order", () => {
  const LD = require("../../docs/live_data.js");
  const d = LD.buildData({ songs: "song_no,title\nTY10,Ten\n2,Two\nty2,TwoT\nTY030,Thirty\n",
    lyrics: "song_no,verse,telugu\nty10,P1,x\n", videos: "song_no,label,youtube_url\nTY2,v,https://youtu.be/abc\n" }, "T");
  assert.deepStrictEqual(d.songs.map((s) => s.no), [2, "TY2", "TY10", "TY030"]);
  assert.strictEqual(d.songs[2].lines[0].te, "x"); assert.strictEqual(d.songs[1].sources.length, 1);
  assert.throws(() => LD.buildData({ songs: "song_no,title\nTY 1,A\n", lyrics: "", videos: "" }, "T"), (e) => e.message.includes("id like TY030"));
  assert.strictEqual(LD.songId("3.0", ""), 3);
});
check("favorites and share links keep text song ids", () => {
  const LD = require("../../docs/live_data.js");
  const list = LD.cleanFavs([{ c: "tyagaraja", n: "TY030" }, { c: "tyagaraja", n: 4 }, { c: "x", n: "bad id" }]);
  assert.deepStrictEqual(list.map((f) => f.n), ["TY030", 4]);
  const link = LD.encodeFavs(list);
  assert.strictEqual(link, "tyagaraja.TY030.4");
  assert.deepStrictEqual(LD.decodeFavs("tyagaraja.ty030.4").map((f) => f.n), ["TY030", 4]);
  assert.deepStrictEqual(LD.songIndex("song_no,title\nTY030,A\n7,B\n,blank\n").map((s) => s.n), ["TY030", 7]);
  assert.deepStrictEqual(LD.searchSongs([{ n: "TY10", title: "Rama" }, { n: "TY2", title: "Rama" }, { n: 3, title: "Rama" }], "rama").map((s) => s.n), [3, "TY2", "TY10"]);
});

check("chant columns: found by header, kept apart from the originals, blank cells left out", () => {
  const songs = "song_no,title\n1,A\n";
  const d = buildData({ songs, videos: "", lyrics: "song_no,verse,Telugu,devanagari,x,Transliteration_Chant,telugu_chant,devanagari_chant\n1,P,ఒక,एक,,o-ka,ఒ-క,\n" }, "T");
  const l = d.songs[0].lines[0];
  assert.strictEqual(d.chant, true);
  assert.deepStrictEqual([l.te, l.dev, l.teC, l.enC, "devC" in l], ["ఒక", "एक", "ఒ-క", "o-ka", false]);
  assert.strictEqual(buildData({ songs, videos: "", lyrics: "song_no,verse,telugu\n1,P,ఒక\n" }, "T").chant, undefined);
});
check("chant markers: empty elements, so the text left over has none of them", () => {
  const { chantHtml } = require("../../docs/live_data.js");
  const m = (c) => `<span class="${c}"></span>`;
  assert.strictEqual(chantHtml("a-b c · d"), `a${m("brk")}b c${m("yati")} d`);
  assert.strictEqual(chantHtml("tat +\r\neva + x"), `tat${m("plus")}\neva + x`);
  assert.strictEqual(chantHtml("తిమిర‿\n‿ద్విషాం"), `తిమిర${m("tie")}\n${m("tie")}ద్విషాం`);
  assert.strictEqual(chantHtml('<b> & "q"'), "&lt;b&gt; &amp; &quot;q&quot;");
  // aksharas: one count per word, above it; hyphens stay inside a word; verse closers are not words
  const w = (n, t) => `<span class="ak" data-n="${n}">${t}</span>`;
  assert.strictEqual(chantHtml("శివా కామేశ్వరాంక-స్థా |\nశివ || 21 ||", "2 6 2").replace(/<span class="vnum">(.*?)<\/span>/, "$1"),
    `${w(2, "శివా")} ${w(6, "కామేశ్వరాంక" + m("brk") + "స్థా")} |\n${w(2, "శివ")} || 21 ||`);
  assert.strictEqual(chantHtml("a b", "1 2 3"), "a b");  // wrong number of counts: ignored
  assert.strictEqual(chantHtml("a b", "1 x"), "a b");     // not numbers: ignored
  assert.strictEqual(chantHtml("a b", ""), "a b");
  const L = buildData({ songs: "song_no,title\n1,T", lyrics: "song_no,verse,telugu,telugu_chant,aksharas\n1,S1,x,\"a b\\nc\",1 2 3", videos: "song_no,youtube_url" }).songs[0].lines[0];
  assert.strictEqual(L.ak, "1 2 3");
  assert.strictEqual(chantHtml("ka-ra · na‿ +").replace(/<[^>]*>/g, ""), "kara na");
});
check("chant view keeps a closing verse number in one piece", () => {
  const { chantHtml } = require("../../docs/live_data.js");
  const v = (t) => `<span class="vnum">${t}</span>`;
  assert.strictEqual(chantHtml("lahari || 2 ||"), `lahari ${v("|| 2 ||")}`);
  assert.strictEqual(chantHtml("लहरी ॥ २ ॥"), `लहरी ${v("॥ २ ॥")}`);
  assert.strictEqual(chantHtml("a | b || c"), "a | b || c");
});
check("metre line: columns found by header, blanks skipped, labels follow the script", () => {
  const { metreLine } = require("../../docs/live_data.js");
  const s = buildData({ songs: "song_no,title,chandas,syllables,Writer,yati\n1,A,Sragvini,12,W,\n2,B,,,,\n", lyrics: "", videos: "" }, "T").songs;
  assert.strictEqual(metreLine(s[0], "en"), "Chandas: Sragvini · Syllables per pāda: 12");
  assert.strictEqual(metreLine(s[0], "te"), "ఛందస్సు: Sragvini · పాదానికి అక్షరాలు: 12");
  assert.strictEqual(metreLine(s[1], "en"), "");
});

check("singer names: notes dropped, joint recordings split, broadcasters left out", () => {
  const { singerNames } = require("../../docs/live_data.js");
  assert.deepStrictEqual(singerNames("M.S. Subbulakshmi, Radha Viswanathan (lyrical)"), ["M.S. Subbulakshmi", "Radha Viswanathan"]);
  assert.deepStrictEqual(singerNames("Dr. M. Balamuralikrishna & group (AIR Raagam)"), ["M. Balamuralikrishna"]);
  assert.deepStrictEqual(singerNames("Nedunuri Krishnamurthy & group (AIR Hyderabad)"), ["Nedunuri Krishnamurthy"]);
  assert.deepStrictEqual(singerNames("AIR Vijayawada (Bhakti Ranjani)"), []);
  assert.deepStrictEqual(singerNames("SVBC TTD"), []);
  assert.deepStrictEqual(singerNames("Bhakthi Om Music"), []);
  assert.deepStrictEqual(singerNames("S.P. Balasubrahmanyam — Kalaganti"), ["S.P. Balasubrahmanyam"]);
  assert.deepStrictEqual(singerNames("Bala Murali Krishna & disciples"), ["M. Balamuralikrishna"]);
  assert.deepStrictEqual(singerNames("Ranjani - Gayatri"), ["Ranjani - Gayatri"]);
});
check("singer list: songs across collections, each once, and the matching recording", () => {
  const { singerSongs, singerList, singerSource } = require("../../docs/live_data.js");
  const u = "https://youtu.be/abcdefghijk";
  const a = singerSongs("song_no,title\n1,One\n2,Two\n", `song_no,label,youtube_url\n1,P. Susheela,${u}\n1,P. Susheela (live),${u}\n2,S. Janaki,${u}\n9,S. Janaki,${u}\n2,X,\n`);
  const b = singerSongs("song_no,title\nSA001,Three\n", `song_no,label,youtube_url\nSA001,P Susheela,${u}\n`);
  const list = singerList([{ c: "a", songs: a }, { c: "b", songs: b }]);
  assert.deepStrictEqual(list.map((s) => [s.name, s.songs.map((x) => `${x.c}.${x.n}`)]), [["P. Susheela", ["a.1", "b.SA001"]], ["S. Janaki", ["a.2"]]]);
  assert.strictEqual(singerSource([{ label: "S. Janaki" }, { label: "P. Susheela (live)" }], list[0].key), 1);
  assert.strictEqual(singerSource([{ label: "S. Janaki" }], list[0].key), -1);
});

process.exit(fails ? 1 : 0);
