#!/usr/bin/env python3
"""
Assemble Master with Yuna-derived GPT-SoVITS Jia Voice
"""

import os
import subprocess
import requests
from pathlib import Path

PROJECT_ROOT = Path("/Users/peterridilla/Documents/fun/kanshu/videos")
DIALOGUE_DIR = PROJECT_ROOT / "content/hot_water_dialogue"
RENDERS_DIR = DIALOGUE_DIR / "renders"
SFX_SLAM = PROJECT_ROOT / "engine/public/sfx/sfx_tap_ceramic.mp3"
ARTIFACT_DIR = Path("/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7")

def run(cmd):
    print(f"▶ {' '.join(cmd)}")
    subprocess.run(cmd, check=True)

def main():
    print("=== Step 1: Prepare Yuna Dialogue Audio Tracks ===")
    
    # Cut 1: Maya
    cut1_src = DIALOGUE_DIR / "cut1_maya.wav"
    cut1_audio = DIALOGUE_DIR / "yuna_edition_cut1_audio.wav"
    run([
        "ffmpeg", "-y", "-i", str(cut1_src),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "pcm_s16le", str(cut1_audio)
    ])
    
    # Cut 2: Jia (Yuna GPT-SoVITS) + Mug Slam SFX
    cut2_src = DIALOGUE_DIR / "cut2_jia_yuna.wav"
    cut2_audio = DIALOGUE_DIR / "yuna_edition_cut2_audio.wav"
    filter_cut2 = "[1:a]adelay=100|100,volume=1.3[slam];[0:a][slam]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    run([
        "ffmpeg", "-y",
        "-i", str(cut2_src),
        "-i", str(SFX_SLAM),
        "-filter_complex", filter_cut2,
        "-map", "[out]",
        "-c:a", "pcm_s16le",
        str(cut2_audio)
    ])
    
    # Cut 3: Maya + atempo=1.22
    cut3_src = DIALOGUE_DIR / "gpt_sovits_cut3_maya.wav"
    cut3_audio = DIALOGUE_DIR / "yuna_edition_cut3_audio.wav"
    run([
        "ffmpeg", "-y",
        "-i", str(cut3_src),
        "-af", "atempo=1.22,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "pcm_s16le",
        str(cut3_audio)
    ])
    
    # Cut 4: Jia (Yuna GPT-SoVITS) + atempo=1.12
    cut4_src = DIALOGUE_DIR / "cut4_jia_yuna.wav"
    cut4_audio = DIALOGUE_DIR / "yuna_edition_cut4_audio.wav"
    run([
        "ffmpeg", "-y",
        "-i", str(cut4_src),
        "-af", "atempo=1.12,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "pcm_s16le",
        str(cut4_audio)
    ])
    
    # Cut 5: Maya
    cut5_src = DIALOGUE_DIR / "gpt_sovits_cut5_maya.wav"
    cut5_audio = DIALOGUE_DIR / "yuna_edition_cut5_audio.wav"
    run([
        "ffmpeg", "-y", "-i", str(cut5_src),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "pcm_s16le", str(cut5_audio)
    ])

    print("\n=== Step 2: Mux Each Cut with Stepped 12 FPS Video ===")
    cut_masters = []
    for i in range(1, 6):
        video_in = RENDERS_DIR / f"veo31_fast_cut{i}_stepped_12fps.mp4"
        audio_in = DIALOGUE_DIR / f"yuna_edition_cut{i}_audio.wav"
        out_master = RENDERS_DIR / f"cut{i}_yuna_edition.mp4"
        run([
            "ffmpeg", "-y",
            "-i", str(video_in),
            "-i", str(audio_in),
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-shortest",
            str(out_master)
        ])
        cut_masters.append(out_master)

    print("\n=== Step 3: Concatenate Continuous Episode Master ===")
    concat_txt = RENDERS_DIR / "concat_yuna_master.txt"
    with open(concat_txt, "w") as f:
        for m in cut_masters:
            f.write(f"file '{m.resolve()}'\n")

    master_final = RENDERS_DIR / "hot_water_yuna_edition_master.mp4"
    run([
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", str(concat_txt),
        "-c", "copy",
        str(master_final)
    ])

    print("\n=== Step 4: Copy Deliverables to Brain Artifacts ===")
    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    for i, m in enumerate(cut_masters, start=1):
        target = ARTIFACT_DIR / f"cut{i}_yuna_edition.mp4"
        run(["cp", "-f", str(m), str(target)])
    run(["cp", "-f", str(master_final), str(ARTIFACT_DIR / "hot_water_yuna_edition_master.mp4")])
    
    # Also update canonical final files if approved
    run(["cp", "-f", str(cut_masters[1]), str(ARTIFACT_DIR / "cut2_master_final.mp4")])
    run(["cp", "-f", str(cut_masters[3]), str(ARTIFACT_DIR / "cut4_master_final.mp4")])
    run(["cp", "-f", str(master_final), str(ARTIFACT_DIR / "hot_water_episode_master.mp4")])

    print("\n=== Step 5: Verify Entire Master Video via Scribe STT ===")
    api_key = ""
    env_file = Path.home() / ".env"
    if env_file.exists():
        with open(env_file) as f:
            for line in f:
                if line.startswith("ELEVENLABS_API_KEY="):
                    api_key = line.strip().split("=", 1)[1].strip("\"'")
    
    if api_key:
        tmp_master_wav = DIALOGUE_DIR / "yuna_master_stt.wav"
        run(["ffmpeg", "-y", "-i", str(master_final), "-vn", "-c:a", "pcm_s16le", "-ar", "16000", "-ac", "1", str(tmp_master_wav)])
        
        url = "https://api.elevenlabs.io/v1/speech-to-text"
        headers = {"xi-api-key": api_key}
        with open(tmp_master_wav, "rb") as f:
            files = {"file": ("master.wav", f, "audio/wav")}
            data = {"model_id": "scribe_v1", "timestamps_granularity": "word"}
            r = requests.post(url, headers=headers, data=data, files=files, timeout=60)
            res = r.json()
            print("\nFull Master Transcribed Text:")
            print(res.get("text", "NO TEXT"))
            print("\nWord Timing Breakdown:")
            for w in res.get("words", []):
                if w.get("type") == "word":
                    print(f"  [{w['start']:.2f}s -> {w['end']:.2f}s] {w['text']}")

    print("\n🎉 Yuna edition master assembled successfully!")

if __name__ == "__main__":
    main()
