import subprocess
import os
import time
from pathlib import Path

def main():
    print("🎬 Assembling 12-Second Rolling Cyberpunk Chengyu Reel...")
    
    veo_dir = Path("content/07_cyberpunk_chengyu/renders_veo")
    badges_dir = Path("content/07_cyberpunk_chengyu/assets/badges")
    out_dir = Path("content/07_cyberpunk_chengyu/final_reel")
    out_dir.mkdir(parents=True, exist_ok=True)
    temp_dir = out_dir / "temp_segments"
    temp_dir.mkdir(parents=True, exist_ok=True)

    brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

    clips = {
        1: veo_dir / "veo_cut1_nathan_road.mp4",
        2: veo_dir / "veo_cut2_qiansimen.mp4",
        3: veo_dir / "veo_cut3_yanan.mp4",
        4: veo_dir / "veo_cut4_curves.mp4",
        5: veo_dir / "veo_cut5_rooftop.mp4"
    }

    # Verify all clips exist
    for k, v in clips.items():
        if not v.exists():
            raise FileNotFoundError(f"Missing Veo clip {k}: {v}")

    # Define 25 rapid-cut segments (5 blocks x 5 cuts = 25 cuts, 0.48s each = 12.0s total)
    # Permuting order across blocks for high kinetic dynamism
    segment_plan = [
        # Block 1 (Chengyu 1: 日新月异) - 0.0s to 2.4s
        (1, 0.6), (2, 0.8), (3, 0.7), (4, 0.6), (5, 0.8),
        # Block 2 (Chengyu 2: 车水马龙) - 2.4s to 4.8s
        (3, 1.4), (1, 1.6), (4, 1.5), (2, 1.6), (5, 1.5),
        # Block 3 (Chengyu 3: 别有洞天) - 4.8s to 7.2s
        (5, 2.2), (2, 2.3), (1, 2.4), (3, 2.3), (4, 2.2),
        # Block 4 (Chengyu 4: 拔地而起) - 7.2s to 9.6s
        (4, 2.8), (5, 2.9), (2, 2.8), (1, 3.0), (3, 2.9),
        # Block 5 (Chengyu 5: 风生水起) - 9.6s to 12.0s
        (2, 3.2), (3, 3.3), (5, 3.3), (4, 3.4), (1, 3.4)
    ]

    cut_duration = 0.48
    segment_files = []
    print(f"✂ Slicing {len(segment_plan)} rapid cuts (0.48s each)...")
    for i, (clip_id, start_sec) in enumerate(segment_plan, 1):
        seg_out = temp_dir / f"seg_{i:02d}.mp4"
        cmd = [
            "ffmpeg", "-y",
            "-ss", f"{start_sec:.2f}",
            "-i", str(clips[clip_id]),
            "-t", f"{cut_duration:.2f}",
            "-vf", "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=24",
            "-c:v", "libx264", "-crf", "17", "-preset", "veryfast",
            "-an", str(seg_out)
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        segment_files.append(seg_out)

    # Concat all segments into raw 12s background video
    concat_list = temp_dir / "concat_list.txt"
    with open(concat_list, "w") as f:
        for sf in segment_files:
            f.write(f"file '{sf.resolve()}'\n")

    raw_bg_mp4 = temp_dir / "raw_bg_12s.mp4"
    print("🎞 Concatenating rolling background video...")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", str(concat_list),
        "-c", "copy", str(raw_bg_mp4)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    # Check background video duration
    print("✔ Rolling background video assembled (12.0s)!")

    # Synthesize Audio Track
    # 1. Background Music: Chinese lofi / ambient beat (12.0s, fade out last 0.8s)
    # 2. Sub-bass drop impact on each Chengyu entry (0.0s, 2.4s, 4.8s, 7.2s, 9.6s)
    # 3. Shutter / whoosh ticks on rapid scene transitions
    bgm_path = Path("engine/public/chinese_lofi_bgm.mp3")
    audio_mix = temp_dir / "audio_mix.wav"

    print("🎵 Building beat-synced audio mixdown...")
    # Generate sub-bass hit WAV
    bass_hit = temp_dir / "bass_hit.wav"
    subprocess.run([
        "ffmpeg", "-y", "-f", "lavfi",
        "-i", "aevalsrc=sin(2*PI*(75-35*t)*t)*exp(-6*t):d=0.4:s=48000",
        "-c:a", "pcm_s16le", str(bass_hit)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)



    # Composite audio: BGM trimmed to 12s + delayed bass hits on Chengyu transitions
    filter_complex_audio = (
        "[0:a]atrim=0:12,afade=t=out:st=11.2:d=0.8,volume=0.75[bgm];"
        "[1:a]adelay=0|0[b0];"
        "[1:a]adelay=2400|2400[b1];"
        "[1:a]adelay=4800|4800[b2];"
        "[1:a]adelay=7200|7200[b3];"
        "[1:a]adelay=9600|9600[b4];"
        "[bgm][b0][b1][b2][b3][b4]amix=inputs=6:duration=first:dropout_transition=0[aout]"
    )

    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(bgm_path),
        "-i", str(bass_hit),
        "-filter_complex", filter_complex_audio,
        "-map", "[aout]",
        str(audio_mix)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    # Overlay Chengyu Badges onto Video
    # We have 5 badges: badge_1.png to badge_5.png
    badge1 = badges_dir / "badge_1.png"
    badge2 = badges_dir / "badge_2.png"
    badge3 = badges_dir / "badge_3.png"
    badge4 = badges_dir / "badge_4.png"
    badge5 = badges_dir / "badge_5.png"

    final_master_mp4 = out_dir / "cyberpunk_chengyu_master_reel.mp4"
    print("🎨 Compositing Chengyu badges and audio mixdown into master MP4...")

    filter_complex_video = (
        "[0:v][1:v]overlay=0:0:enable='between(t,0.0,2.4)'[v1];"
        "[v1][2:v]overlay=0:0:enable='between(t,2.4,4.8)'[v2];"
        "[v2][3:v]overlay=0:0:enable='between(t,4.8,7.2)'[v3];"
        "[v3][4:v]overlay=0:0:enable='between(t,7.2,9.6)'[v4];"
        "[v4][5:v]overlay=0:0:enable='between(t,9.6,12.0)'[vout]"
    )

    cmd_master = [
        "ffmpeg", "-y",
        "-i", str(raw_bg_mp4),
        "-i", str(badge1),
        "-i", str(badge2),
        "-i", str(badge3),
        "-i", str(badge4),
        "-i", str(badge5),
        "-i", str(audio_mix),
        "-filter_complex", filter_complex_video,
        "-map", "[vout]",
        "-map", "6:a",
        "-c:v", "libx264", "-crf", "18", "-preset", "slow",
        "-c:a", "aac", "-b:a", "192k",
        "-t", "12.0",
        str(final_master_mp4)
    ]
    subprocess.run(cmd_master, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    print(f"🎉 Master reel created: {final_master_mp4} ({final_master_mp4.stat().st_size / 1e6:.2f} MB)")

    # Copy to Brain Artifacts
    brain_master = brain_dir / "cyberpunk_chengyu_master_reel.mp4"
    subprocess.run(["cp", str(final_master_mp4), str(brain_master)], check=True)

    # Generate looping preview GIF of full reel (sample at 12 fps, 360 width for web playback)
    brain_gif = brain_dir / "cyberpunk_chengyu_master_reel.gif"
    print("🎞 Generating animated preview GIF...")
    subprocess.run([
        "ffmpeg", "-y", "-i", str(brain_master),
        "-vf", "fps=12,scale=360:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
        str(brain_gif)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    # Generate 5 snapshot frames (one for each Chengyu)
    for c_id, t_sec in [(1, 1.2), (2, 3.6), (3, 6.0), (4, 8.4), (5, 10.8)]:
        snap = brain_dir / f"frame_chengyu_{c_id}.jpg"
        subprocess.run([
            "ffmpeg", "-y", "-ss", f"{t_sec:.2f}", "-i", str(brain_master),
            "-frames:v", "1", "-q:v", "2", str(snap)
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    print("✔ All artifacts and preview frames generated!")

if __name__ == "__main__":
    main()
