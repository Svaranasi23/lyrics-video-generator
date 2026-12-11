"""Unit tests for build.py (no browser needed). Run: python tests/test_build.py"""
import os
import sys
import tempfile

import openpyxl

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import build  # noqa: E402

FAILS = []


def check(name, cond, detail=""):
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  {detail}"))
    if not cond:
        FAILS.append(name)


def make(songs, lines, videos):
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    for name, header, data in (
        ("Songs", ["song_no", "title", "raga"], songs),
        ("Lyrics", ["song_no", "verse", "devanagari", "telugu", "transliteration", "telugu_phonetic", "meaning_te", "meaning_en"], lines),
        ("Videos", ["song_no", "label", "youtube_url", "start_sec", "end_sec"], videos),
    ):
        ws = wb.create_sheet(name)
        ws.append(header)
        for r in data:
            ws.append(r)
    f = os.path.join(tempfile.mkdtemp(), "t.xlsx")
    wb.save(f)
    return f


def raises(f, text):
    try:
        build.build_data(f)
    except ValueError as e:
        return text in str(e)
    return False


S = [[1, "Alpha", "Todi"], [2, "Beta", None], [3, "Stotra", None]]
L = [[1, "C1", "d1", "t1", "e1", "p1", "అర్థం", "meaning one"], [1, "C1", "d2", "t2", "e2", "p2"],
     [1, "S1.1", "ds", "ts", "es", "ps"], [1, "C2", "d3", "t3", "e3", "p3"], [1, "C2", "", "", "", ""],
     [3, "S1", "", "one", "", ""], [3, "D1", "", "two", "", ""]]
VID = [[1, "Final pick", "https://www.youtube.com/watch?v=abc123", None, None],
       [1, "Chapter", "https://www.youtube.com/watch?v=zzz999&t=30", None, 120],
       [1, "Blank link", None, None, None],
       [2, "Short", "https://youtu.be/xyz?t=5", 7, None]]

d = build.build_data(make(S, L, VID))
s1, s2, s3 = d["songs"]
check("songs sorted", [s["no"] for s in d["songs"]] == [1, 2, 3])
check("lines keep the sheet's row order", [l["te"] for l in s1["lines"][:2]] == ["t1", "t2"])
check("sloka goes to slokas, not lines", [l["te"] for l in s1["slokas"]] == ["ts"] and len(s1["lines"]) == 3)
check("blank Telugu row ignored", len(s1["lines"]) == 3)
check("verse codes kept", s1["lines"][0]["v"] == "C1" and s1["slokas"][0]["v"] == "S1.1")
check("a song of slokas shows them as lyrics", [l["te"] for l in s3["lines"]] == ["one", "two"] and not s3["slokas"])
check("meaning on first line of verse only", "mean" in s1["lines"][0] and "mean" not in s1["lines"][1])
check("meaning text kept", s1["lines"][0]["mean"] == {"te": "అర్థం", "en": "meaning one"})
check("blank meaning publishes nothing", "mean" not in s1["lines"][2] and "mean" not in s1["slokas"][0])
check("song with no lines is kept", s2["lines"] == [] and s2["title"] == "Beta" and s2["raga"] == "")
check("multiple videos per song", [x["label"] for x in s1["sources"]] == ["Final pick", "Chapter"])
check("blank video link skipped", len(s1["sources"]) == 2)
check("start/end from columns, start from URL otherwise",
      s1["sources"][1]["start"] == 30 and s1["sources"][1]["end"] == 120 and s2["sources"][0]["start"] == 7)
check("dash cell counts as blank", build.cell("-") == "" and build.cell(None) == "" and build.cell(" x ") == "x")

check("error: line for unknown song", raises(make(S, [[9, "C1", 1, "", "t", "", ""]], VID), "song 9"))
check("error: video for unknown song", raises(make(S, L, [[9, "x", "https://youtu.be/a", None, None]]), "song 9"))
wb = openpyxl.load_workbook(make(S, L, VID))
del wb["Videos"]
nov = os.path.join(tempfile.mkdtemp(), "nov.xlsx")
wb.save(nov)
check("error: missing tab", raises(nov, "missing tab: Videos"))

# text song ids (TY030): accepted on every tab, capitals, numbers first then natural order
tx = build.build_data(make([["TY10", "Ten", ""], [2, "Two", ""], ["ty2", "TwoT", ""], ["TY030", "Thirty", ""]],
                           [["ty10", "P1", "", "x", "", "", "", ""]], [["TY2", "v", "https://youtu.be/abc", None, None]]))
check("text song ids sorted after numbers", [s["no"] for s in tx["songs"]] == [2, "TY2", "TY10", "TY030"])
check("text song ids match in any case", tx["songs"][2]["lines"][0]["te"] == "x" and len(tx["songs"][1]["sources"]) == 1)
check("error: song_no with a space", raises(make([["TY 1", "A", ""]], [], []), "id like TY030"))

real = os.path.join(os.path.dirname(__file__), "..", "data", "gg-template.xlsx")
if os.path.exists(real):
    r = build.build_data(real)
    check("real file: 24 songs", len(r["songs"]) == 24, len(r["songs"]))
    check("real file: lyrics missing only for 16, 21, 22",
          [s["no"] for s in r["songs"] if not s["lines"]] == [16, 21, 22])

sys.exit(1 if FAILS else 0)
