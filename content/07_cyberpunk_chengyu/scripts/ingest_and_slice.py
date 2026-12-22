#!/usr/bin/env python3
"""
Cyberpunk Chengyu 0.5s Asset Ingestion & Slicing Pipeline
Reads manifest.json, fetches source clips via yt-dlp, and slices them into
normalized 9:16 vertical 1080x1920 @ 60fps 0.5s micro-clips with color grading.
"""

import os
import sys
import json
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MANIFEST_PATH = BASE_DIR / "manifest.json"
RAW_DIR = BASE_DIR / "assets" / "raw"
CUTS_DIR = BASE_DIR / "assets" / "cuts_0.5s"

def run_command(cmd, desc="Running command"):
    print(f"\n[EXEC] {desc}...")
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"[ERROR] Failed: {desc}")
        print(f"STDERR: {result.stderr[:400]}")
        return False
    return True

def download_source(source):
    vid = source["video_id"]
    sid = source["id"]
    raw_path = RAW_DIR / f"{sid}.mp4"

    if raw_path.exists() and raw_path.stat().st_size > 100000:
        print(f"[SKIP] Raw source {sid} already exists ({raw_path.stat().st_size // 1024} KB)")
        return True

    url = f"https://www.youtube.com/watch?v={vid}"
    max_end = max(s["start_time"] + s["duration"] for s in source["slices"]) + 2.0
    section_arg = f"*00:00-{int(max_end):02d}"

    cmd = [
        "yt-dlp",
        "--extractor-args", "youtube:player_client=android",
        "-f", "bestvideo[height<=1080][ext=mp4]/b[height<=1080]/b",
        "--download-sections", section_arg,
        "-o", str(raw_path),
        url
    ]

    ok = run_command(cmd, f"Downloading raw footage for {sid} ({source['title']})")
    return ok

def slice_clip(source, s):
    slice_id = s["slice_id"]
    start_time = s["start_time"]
    duration = s["duration"]
    raw_path = RAW_DIR / f"{source['id']}.mp4"
    out_path = CUTS_DIR / f"{slice_id}.mp4"

    if out_path.exists() and out_path.stat().st_size > 50000:
        print(f"  [OK] Slice {slice_id} already exists ({out_path.stat().st_size // 1024} KB)")
        return True

    if not raw_path.exists():
        print(f"  [MISSING] Raw source {raw_path} not found for {slice_id}")
        return False

    # 9:16 vertical crop, 60fps normalization, cyberpunk color touch
    vf = (
        "scale=1080:1920:force_original_aspect_ratio=increase,"
        "crop=1080:1920,"
        "setsar=1,"
        "fps=60,"
        "eq=contrast=1.08:brightness=-0.02:saturation=1.12"
    )

    cmd = [
        "ffmpeg", "-y",
        "-ss", str(start_time),
        "-t", str(duration),
        "-i", str(raw_path),
        "-vf", vf,
        "-an",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        str(out_path)
    ]

    ok = run_command(cmd, f"Slicing 0.5s cut: {slice_id}")
    if ok and out_path.exists():
        print(f"  [GENERATED] {slice_id}.mp4 ({out_path.stat().st_size // 1024} KB)")
    return ok

def main():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    CUTS_DIR.mkdir(parents=True, exist_ok=True)

    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    total_sources = len(manifest["sources"])
    total_slices = sum(len(s["slices"]) for s in manifest["sources"])
    print(f"==================================================")
    print(f"Cyberpunk Chengyu Asset Pipeline: {total_sources} sources, {total_slices} cuts")
    print(f"Target format: 1080x1920 @ 60fps, 0.5s (30 frames)")
    print(f"==================================================")

    # 1. Download raw sources
    for i, source in enumerate(manifest["sources"], 1):
        print(f"\n[{i}/{total_sources}] Processing Source: {source['id']} - {source['title']}")
        download_source(source)

    # 2. Slice each cut
    print(f"\n==================================================")
    print(f"Extracting 0.5s Cuts...")
    print(f"==================================================")
    success_count = 0
    for source in manifest["sources"]:
        for s in source["slices"]:
            if slice_clip(source, s):
                success_count += 1

    print(f"\n==================================================")
    print(f"Pipeline Complete: {success_count}/{total_slices} cuts ready in {CUTS_DIR}")
    print(f"==================================================")

if __name__ == "__main__":
    main()
