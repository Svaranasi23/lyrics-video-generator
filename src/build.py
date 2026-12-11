"""Build the sing-along page from the standard template workbook.

Usage: python build.py data/gg-template.xlsx template.html dist/index.html [collection title]

The workbook has tabs Songs, Lyrics (formerly Lines), Videos (see its "Read me" tab).
Meanings are optional per verse: a blank cell publishes nothing.
"""
import json
import os
import re
import sys
from urllib.parse import parse_qs, urlparse

import openpyxl

DEFAULT_TITLE = "Gita Govindam — Ashtapadi"


def cell(v):
    """Cell text, or '' for blank (None, '', '-')."""
    s = "" if v is None else str(v).strip()
    return "" if s == "-" else s


def song_id(v, what):
    """song_no: a number (1, 2, 3.0) or a text id such as TY030, kept in capitals (same rule as live_data.js)."""
    s = "" if v is None else str(v).strip()
    if re.fullmatch(r"\d+(\.\d+)?", s):
        return int(float(s))
    if re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", s):
        return s.upper()
    raise ValueError(f"{what}: expected a number or an id like TY030 (letters, digits, - and _, starting with a letter or digit), got {s!r}")


def id_order(k):
    """Numbers first by value, then text ids with their inner numbers by value (TY2 before TY10)."""
    if isinstance(k, int):
        return (0, k, ())
    parts = re.split(r"(\d+)", k)
    return (1, 0, tuple((int(p), p) if i % 2 else (-1, p) for i, p in enumerate(parts)))


def to_int(v, what):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        raise ValueError(f"{what}: expected a number, got {v!r}")


def yt_id(url):
    """Return (video_id, start_seconds) for a YouTube URL, else None."""
    if not url:
        return None
    u = urlparse(url)
    host, vid = u.netloc.lower(), None
    if "youtu.be" in host:
        vid = u.path.lstrip("/").split("/")[0]
    elif "youtube.com" in host and "music." not in host:
        vid = parse_qs(u.query).get("v", [None])[0]
    if not vid:
        return None
    t = parse_qs(u.query).get("t", ["0"])[0]
    return vid, int(re.sub(r"\D", "", t) or 0)


def rows(ws):
    """Data rows as dicts keyed by the header row; skips fully blank rows."""
    it = ws.iter_rows(values_only=True)
    header = [cell(h) for h in next(it)]
    for n, r in enumerate(it, 2):
        d = {h: r[i] if i < len(r) else None for i, h in enumerate(header) if h}
        if any(cell(v) for v in d.values()):
            d["_row"] = n
            yield d


def verse_type(code):
    """The letter of a verse code (P, A, C, S, D, or the old G), or '' for other text."""
    m = re.fullmatch(r"([PACSDG])(\d+(?:\.\d+)?)?", code, re.I)
    return m.group(1).upper() if m else ""


def build_data(path, title=DEFAULT_TITLE):
    wb = openpyxl.load_workbook(path, data_only=True)
    lyrics_tab = "Lines" if "Lines" in wb.sheetnames else "Lyrics"  # old exports say Lines
    for tab in ("Songs", lyrics_tab, "Videos"):
        if tab not in wb.sheetnames:
            raise ValueError(f"missing tab: {tab}")

    songs = {}
    for r in rows(wb["Songs"]):
        no = song_id(r.get("song_no"), f"Songs row {r['_row']} song_no")
        songs[no] = {"no": no, "title": cell(r.get("title")), "raga": cell(r.get("raga")), "thalam": cell(r.get("thalam") or r.get("tala") or r.get("thala")),
                     "writer": cell(r.get("writer")),
                     "sources": [], "slokas": [], "lines": []}
        src = cell(r.get("Meaning source") or r.get("meaning_source") or r.get("Meanings_src"))
        if src and not re.search(r"not recorded|unknown|possibly ai|^ai\b", src, re.I):
            songs[no]["meanSrc"] = src
        context = {k: cell(r.get(h)) for k, h in (("te", "Song_Context"), ("en", "Song_Context_en"))}
        if any(context.values()):
            songs[no]["context"] = {k: v for k, v in context.items() if v}

    verses = {}  # (song, verse) -> info, in the order verses first appear on the Lyrics tab
    for r in rows(wb[lyrics_tab]):
        no = song_id(r.get("song_no"), f"Lyrics row {r['_row']} song_no")
        if no not in songs:
            raise ValueError(f"Lyrics row {r['_row']}: song {no} is not in the Songs tab")
        verse = cell(r.get("verse"))
        key = (no, verse.upper() if verse else f"#row{r['_row']}")  # with no verse, each row is its own section
        info = verses.setdefault(key, {"code": verse.upper() if verse_type(verse) else verse, "mean": {}, "lines": []})
        for k in ("te", "en"):
            m = cell(r.get(f"meaning_{k}"))
            if m and k not in info["mean"]:
                info["mean"][k] = m
        line = {"dev": cell(r.get("devanagari")), "te": cell(r.get("telugu")),
                "en": cell(r.get("transliteration")), "tes": cell(r.get("telugu_phonetic"))}
        if not line["te"]:
            continue  # Telugu is required; a row without it is ignored
        info["lines"].append(line)

    has_body = {no for (no, _), i in verses.items() if verse_type(i["code"]) in ("P", "C", "G") and i["lines"]}
    for (no, _), info in verses.items():
        ls = info["lines"]  # in the Sheet's row order
        for i, l in enumerate(ls):
            l["v"] = info["code"]
            if i == 0 and info["mean"]:
                l["mean"] = info["mean"]  # meaning rides on the first line of its verse
        opening = verse_type(info["code"]) == "S" and no in has_body
        songs[no]["slokas" if opening else "lines"].extend(ls)

    for r in rows(wb["Videos"]):
        no = song_id(r.get("song_no"), f"Videos row {r['_row']} song_no")
        if no not in songs:
            raise ValueError(f"Videos row {r['_row']}: song {no} is not in the Songs tab")
        y = yt_id(cell(r.get("youtube_url")))
        if not y:
            continue  # blank or unrecognised link
        start = to_int(r["start_sec"], "start_sec") if cell(r.get("start_sec")) else y[1]
        end = to_int(r["end_sec"], "end_sec") if cell(r.get("end_sec")) else None
        songs[no]["sources"].append({"label": cell(r.get("label")) or "Video", "id": y[0],
                                     "start": start, "end": end})

    return {"collection": title, "songs": [songs[k] for k in sorted(songs, key=id_order)]}


def render(data, template_path, out_path):
    html = open(template_path, encoding="utf-8").read()
    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    html = html.replace("/*__DATA__*/null", payload)
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    open(out_path, "w", encoding="utf-8").write(html)


if __name__ == "__main__":
    xlsx, template, out = sys.argv[1:4]
    data = build_data(xlsx, sys.argv[4] if len(sys.argv) > 4 else DEFAULT_TITLE)
    render(data, template, out)
    s = data["songs"]
    print(f"songs={len(s)} lines={sum(len(x['lines']) for x in s)} "
          f"meanings={sum(1 for x in s for l in x['lines'] + x['slokas'] if 'mean' in l)} "
          f"missing_lyrics={[x['no'] for x in s if not x['lines']]} "
          f"no_video={[x['no'] for x in s if not x['sources']]}")
