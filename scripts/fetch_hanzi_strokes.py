#!/usr/bin/env python3
"""Downloads exact MakeMeAHanzi / hanzi-writer-data SVG calligraphic stroke paths for 木 本 王 玉 土 士."""
import json
import urllib.parse
import urllib.request
from pathlib import Path

CHARS = ["木", "本", "王", "玉", "土", "士"]
OUT = Path("/Users/peterridilla/Documents/fun/kanshu/videos/impostor_grid_studio/src/hanzi_strokes.js")

result = {}
for ch in CHARS:
    encoded = urllib.parse.quote(ch)
    url = f"https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/{encoded}.json"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    result[ch] = {
        "strokes": data["strokes"],
        "medians": data["medians"],
    }
    print(f"Fetched {ch}: {len(data['strokes'])} calligraphic vector strokes")

OUT.write_text(
    "// Auto-generated from MakeMeAHanzi / hanzi-writer-data (MIT/ARPHIC).\n"
    "// Coordinate space: 1024x1024 with Y flipped (standard MakeMeAHanzi transform: translate(0, 900) scale(1, -1)).\n"
    f"export const HANZI_STROKES = {json.dumps(result, ensure_ascii=False, indent=2)};\n",
    encoding="utf-8",
)
print(f"Wrote {OUT}")
