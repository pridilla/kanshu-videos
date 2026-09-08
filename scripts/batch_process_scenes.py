#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests", "rich"]
# ///
"""
Batch Voice Change (S2S AImee) + Speech Alignment (STT Scribe) + Trim
---------------------------------------------------------------------
Processes all driving videos in content/14_etymology_maodun/driving_videos/:
1. Extracts clean audio from video
2. Converts voice to AImee (MBGgaJPW6debJHBqQsSJ) with TikTok broadcast mastering
3. Uses ElevenLabs Scribe STT to find word timestamps and cut dead air
4. Saves trimmed audio, trimmed video (with new voice), and alignment JSON metadata.
"""

import os
import subprocess
import sys
from pathlib import Path
from rich.console import Console
from rich.table import Table
from rich.panel import Panel

console = Console()

VOICE_ID = "MBGgaJPW6debJHBqQsSJ"  # AImee

def main():
    driving_dir = Path("content/14_etymology_maodun/driving_videos")
    raw_dir = Path("content/14_etymology_maodun/raw")
    raw_dir.mkdir(parents=True, exist_ok=True)

    video_files = sorted([f for f in driving_dir.glob("driving_14_*.MOV") if not f.name.endswith("_trimmed.mp4")])

    console.print(Panel.fit(
        f"[bold cyan]🎬 Batch Scene Voice Converter & Speech Aligner[/bold cyan]\n"
        f"Found [bold]{len(video_files)}[/bold] driving videos in `{driving_dir}`\n"
        f"Target Voice: [bold green]AImee ({VOICE_ID})[/bold green]",
        border_style="cyan"
    ))

    summary_table = Table(title="Batch Processing Summary", show_header=True, header_style="bold magenta")
    summary_table.add_column("Scene", style="bold")
    summary_table.add_column("Transcript", style="italic")
    summary_table.add_column("Orig Dur", justify="right")
    summary_table.add_column("Cut Range", justify="center")
    summary_table.add_column("Trim Dur", justify="right", style="green")
    summary_table.add_column("Saved", justify="right", style="yellow")

    for vid in video_files:
        stem = vid.stem  # e.g. driving_14_02
        scene_num = stem.replace("driving_", "")  # e.g. 14_02
        console.print(f"\n[bold yellow]▶ Processing Scene {scene_num} ({vid.name})[/bold yellow]...")

        # 1. Extract raw audio sample
        raw_audio = raw_dir / f"voice_sample_{scene_num}.wav"
        cmd_extract = [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(vid),
            "-vn", "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "1",
            str(raw_audio)
        ]
        subprocess.run(cmd_extract, check=True)
        console.print(f"  ✔ Extracted raw audio: [dim]{raw_audio.name}[/dim]")

        # 2. Run S2S (AImee)
        converted_audio = raw_dir / f"converted_voice_{scene_num}.wav"
        cmd_s2s = [
            "uv", "run", "scripts/speech_to_speech.py",
            "-i", str(raw_audio),
            "-o", str(converted_audio),
            "-v", VOICE_ID
        ]
        subprocess.run(cmd_s2s, check=True)
        console.print(f"  ✔ Converted to AImee voice: [dim]{converted_audio.name}[/dim]")

        # 3. Align and Auto-Trim audio & video
        trimmed_audio = raw_dir / f"converted_voice_{scene_num}_trimmed.wav"
        alignment_json = raw_dir / f"converted_voice_{scene_num}_trimmed.alignment.json"
        
        cmd_trim_audio = [
            "uv", "run", "scripts/auto_trim_speech.py",
            "-i", str(converted_audio),
            "-o", str(trimmed_audio),
            "--save-alignment", str(alignment_json)
        ]
        subprocess.run(cmd_trim_audio, check=True)

        # 4. Mux new voice into driving video and trim video to match
        import json
        with open(alignment_json) as f:
            align_data = json.load(f)

        start_cut = align_data["cut_in"]
        end_cut = align_data["cut_out"]
        orig_dur = align_data["original_duration"]
        trim_dur = align_data["trimmed_duration"]
        transcript = align_data["transcript"]
        saved = orig_dur - trim_dur

        trimmed_video = driving_dir / f"{stem}_aimee_trimmed.mp4"
        cmd_mux_trim = [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_cut:.3f}",
            "-to", f"{end_cut:.3f}",
            "-i", str(vid),
            "-ss", f"{start_cut:.3f}",
            "-to", f"{end_cut:.3f}",
            "-i", str(converted_audio),
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-c:v", "libx264", "-crf", "18", "-preset", "fast",
            "-c:a", "aac", "-b:a", "192k",
            str(trimmed_video)
        ]
        subprocess.run(cmd_mux_trim, check=True)
        console.print(f"  ✔ Trimmed reference video saved: [green]{trimmed_video.name}[/green]")

        summary_table.add_row(
            scene_num,
            f"\"{transcript}\"",
            f"{orig_dur:.2f}s",
            f"{start_cut:.2f}s ➔ {end_cut:.2f}s",
            f"{trim_dur:.2f}s",
            f"{saved:.2f}s"
        )

    console.print("\n")
    console.print(summary_table)
    console.print("\n[bold green]🎉 All scenes converted, aligned, and trimmed successfully![/bold green]\n")


if __name__ == "__main__":
    main()
