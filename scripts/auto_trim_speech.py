#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests", "rich"]
# ///
"""
ElevenLabs STT Speech Alignment & Video Trimmer
-----------------------------------------------
Uses ElevenLabs Speech-to-Text (`scribe_v1`) API to find exact speech start/end
word boundaries and automatically trims idle lead-in / tail silence from video/audio.
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
import requests
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()

def log_info(msg: str) -> None:
    console.print(f"[bold cyan]ℹ [INFO][/bold cyan] {msg}")

def log_success(msg: str) -> None:
    console.print(f"[bold green]✔ [SUCCESS][/bold green] {msg}")

def log_error(msg: str) -> None:
    console.print(f"[bold red]✖ [ERROR][/bold red] {msg}")


def load_api_key() -> str:
    key = os.environ.get("ELEVENLABS_API_KEY")
    if key:
        return key

    for p in [Path.home() / ".env", Path(".env")]:
        if p.exists():
            with open(p) as f:
                for line in f:
                    if line.startswith("ELEVENLABS_API_KEY="):
                        return line.strip().split("=", 1)[1].strip("\"'")

    raise ValueError("ELEVENLABS_API_KEY not found in environment or ~/.env")


def extract_audio_if_needed(media_path: str) -> Tuple[str, bool]:
    """Extracts 16kHz WAV audio from video if input is video."""
    p = Path(media_path)
    if p.suffix.lower() in [".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"]:
        return str(p), False

    tmp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-i", str(p),
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        tmp_wav
    ]
    subprocess.run(cmd, check=True)
    return tmp_wav, True


def align_speech_with_elevenlabs(audio_path: str, api_key: str) -> Dict[str, Any]:
    """Calls ElevenLabs Speech-to-Text API with word-level timestamps."""
    url = "https://api.elevenlabs.io/v1/speech-to-text"
    headers = {"xi-api-key": api_key}
    data = {
        "model_id": "scribe_v1",
        "timestamps_granularity": "word"
    }

    p = Path(audio_path)
    with open(p, "rb") as f:
        files = {"file": (p.name, f, "audio/wav")}
        log_info("Transcribing and aligning audio with ElevenLabs Scribe API...")
        r = requests.post(url, headers=headers, data=data, files=files, timeout=60)
        r.raise_for_status()
        return r.json()


def get_speech_boundaries(stt_result: Dict[str, Any], pre_roll: float = 0.12, post_roll: float = 0.18) -> Tuple[float, float, List[Dict[str, Any]]]:
    """Extracts first and last word timestamps with natural pre/post padding."""
    words = [w for w in stt_result.get("words", []) if w.get("type") == "word"]
    if not words:
        raise ValueError("No words detected in audio transcription.")

    raw_start = words[0]["start"]
    raw_end = words[-1]["end"]
    total_dur = stt_result.get("audio_duration_secs", raw_end + 1.0)

    start_cut = max(0.0, raw_start - pre_roll)
    end_cut = min(total_dur, raw_end + post_roll)

    return start_cut, end_cut, words


def trim_media(input_path: str, output_path: str, start_time: float, end_time: float) -> str:
    """Trims video or audio precisely using ffmpeg."""
    out_p = Path(output_path).resolve()
    out_p.parent.mkdir(parents=True, exist_ok=True)

    is_video = Path(input_path).suffix.lower() in [".mp4", ".mov", ".mkv", ".webm"]

    if is_video:
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_time:.3f}",
            "-to", f"{end_time:.3f}",
            "-i", str(input_path),
            "-c:v", "libx264", "-crf", "18", "-preset", "fast",
            "-c:a", "aac", "-b:a", "192k",
            str(out_p)
        ]
    else:
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_time:.3f}",
            "-to", f"{end_time:.3f}",
            "-i", str(input_path),
            "-c:a", "pcm_s16le",
            str(out_p)
        ]

    subprocess.run(cmd, check=True)
    return str(out_p)


def main():
    parser = argparse.ArgumentParser(description="ElevenLabs STT Speech Alignment & Video Trimmer")
    parser.add_argument("-i", "--input", required=True, help="Input video or audio file")
    parser.add_argument("-o", "--output", help="Output trimmed media file path")
    parser.add_argument("--pre-roll", type=float, default=0.12, help="Seconds before first spoken syllable (default: 0.12s)")
    parser.add_argument("--post-roll", type=float, default=0.18, help="Seconds after final spoken syllable (default: 0.18s)")
    parser.add_argument("--save-alignment", help="Path to save word alignment JSON metadata")
    args = parser.parse_args()

    api_key = load_api_key()
    in_path = Path(args.input).resolve()

    if not in_path.exists():
        log_error(f"Input file not found: {in_path}")
        sys.exit(1)

    if not args.output:
        stem = in_path.stem
        ext = in_path.suffix
        args.output = str(in_path.parent / f"{stem}_trimmed{ext}")

    console.print(Panel.fit(
        f"[bold cyan]ElevenLabs Speech Alignment & Auto-Trimmer[/bold cyan]\n"
        f"Input: [bold]{in_path.name}[/bold]\n"
        f"Output Target: [bold green]{Path(args.output).name}[/bold green]",
        border_style="cyan"
    ))

    # 1. Extract audio
    audio_wav, is_tmp = extract_audio_if_needed(str(in_path))

    try:
        # 2. Call ElevenLabs STT
        stt = align_speech_with_elevenlabs(audio_wav, api_key)
        transcript = stt.get("text", "")
        total_duration = stt.get("audio_duration_secs", 0.0)

        # 3. Calculate boundaries
        start_cut, end_cut, words = get_speech_boundaries(stt, args.pre_roll, args.post_roll)
        trimmed_duration = end_cut - start_cut
        idle_saved = total_duration - trimmed_duration

        # 4. Display alignment table
        table = Table(title=f"🎙️ Speech Alignment: \"{transcript}\"", show_header=True, header_style="bold magenta")
        table.add_column("#", style="dim", width=4)
        table.add_column("Word", style="bold")
        table.add_column("Start (s)", justify="right")
        table.add_column("End (s)", justify="right")
        table.add_column("Duration", justify="right")

        for idx, w in enumerate(words, 1):
            dur = w["end"] - w["start"]
            table.add_row(str(idx), w["text"], f"{w['start']:.3f}", f"{w['end']:.3f}", f"{dur:.2f}s")

        console.print(table)

        console.print(Panel(
            f"⏱️ [bold]Original Duration:[/bold] {total_duration:.3f}s\n"
            f"✂️ [bold]Optimal Cut Range:[/bold] [green]{start_cut:.3f}s[/green] ➔ [green]{end_cut:.3f}s[/green]\n"
            f"⚡ [bold]New Trimmed Duration:[/bold] [bold green]{trimmed_duration:.3f}s[/bold green]\n"
            f"🔥 [bold]Dead Air Removed:[/bold] [bold yellow]{idle_saved:.3f}s[/bold yellow] (Front: {words[0]['start']:.3f}s, Tail: {total_duration - words[-1]['end']:.3f}s)",
            title="✂️ Cut Summary",
            border_style="green"
        ))

        # 5. Perform Trim
        out_file = trim_media(str(in_path), args.output, start_cut, end_cut)
        log_success(f"Trimmed file saved to: [bold green]{out_file}[/bold green]")

        # 6. Save alignment JSON if requested or alongside
        align_json_path = args.save_alignment or str(Path(out_file).with_suffix(".alignment.json"))
        # Re-offset words relative to trimmed start
        shifted_words = []
        for w in words:
            shifted_words.append({
                "word": w["text"],
                "start": max(0.0, round(w["start"] - start_cut, 3)),
                "end": max(0.0, round(w["end"] - start_cut, 3)),
                "duration": round(w["end"] - w["start"], 3)
            })

        alignment_meta = {
            "transcript": transcript,
            "original_duration": total_duration,
            "cut_in": start_cut,
            "cut_out": end_cut,
            "trimmed_duration": trimmed_duration,
            "words": shifted_words
        }

        with open(align_json_path, "w") as f:
            json.dump(alignment_meta, f, indent=2)

        log_info(f"Saved re-synchronized word alignment metadata to: [bold]{Path(align_json_path).name}[/bold]")

    finally:
        if is_tmp and os.path.exists(audio_wav):
            os.remove(audio_wav)


if __name__ == "__main__":
    main()
