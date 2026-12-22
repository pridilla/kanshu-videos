#!/usr/bin/env python3
import subprocess
from pathlib import Path

ROOT = Path("/Users/peterridilla/Documents/fun/kanshu/videos")
DIALOGUE_DIR = ROOT / "content/hot_water_dialogue"
RENDERS_DIR = DIALOGUE_DIR / "renders"
ENGINE_DIR = ROOT / "engine/public/hot_water"
ART_DIR = Path("/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7")

cuts = [
    (1, "cut1_maya.mp3", "veo31_fast_cut1_stepped_12fps.mp4", "cut1_video.mp4"),
    (2, "cut2_jia.mp3", "veo31_fast_cut2_stepped_12fps.mp4", "cut2_video.mp4"),
    (3, "cut3_maya.mp3", "veo31_fast_cut3_stepped_12fps.mp4", "cut3_video.mp4"),
    (4, "cut4_jia.mp3", "veo31_fast_cut4_stepped_12fps.mp4", "cut4_video.mp4"),
    (5, "cut5_maya.mp3", "veo31_fast_cut5_stepped_12fps.mp4", "cut5_video.mp4"),
]

for cut_num, audio_name, stepped_name, final_name in cuts:
    audio_path = DIALOGUE_DIR / audio_name
    stepped_video = RENDERS_DIR / stepped_name
    final_video = RENDERS_DIR / f"cut{cut_num}_master_final.mp4"
    engine_video = ENGINE_DIR / final_name
    
    print(f"🎬 Remuxing Cut {cut_num} with explicit -map 0:v:0 -map 1:a:0...")
    cmd = [
        "ffmpeg", "-y",
        "-i", str(stepped_video),
        "-i", str(audio_path),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        str(final_video)
    ]
    subprocess.run(cmd, check=True)
    
    # Copy to engine and artifacts
    subprocess.run(["cp", "-f", str(final_video), str(engine_video)], check=True)
    subprocess.run(["cp", "-f", str(final_video), str(ART_DIR / f"cut{cut_num}_master_final.mp4")], check=False)
    print(f"✔ Saved Cut {cut_num} -> {final_video.name} and {engine_video.name}")

print("\n🎞 Re-assembling continuous episode master...")
master_out = RENDERS_DIR / "hot_water_episode_master.mp4"
subprocess.run([
    "ffmpeg", "-y",
    "-i", str(ENGINE_DIR / "cut1_video.mp4"),
    "-i", str(ENGINE_DIR / "cut2_video.mp4"),
    "-i", str(ENGINE_DIR / "cut3_video.mp4"),
    "-i", str(ENGINE_DIR / "cut4_video.mp4"),
    "-i", str(ENGINE_DIR / "cut5_video.mp4"),
    "-filter_complex", "[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a][4:v][4:a]concat=n=5:v=1:a=1[v][a]",
    "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "24",
    "-c:a", "aac", "-ar", "48000", "-b:a", "192k",
    str(master_out)
], check=True)

subprocess.run(["cp", "-f", str(master_out), str(ART_DIR / "hot_water_episode_master.mp4")], check=False)
print(f"🎉 Episode master successfully re-assembled: {master_out}")
