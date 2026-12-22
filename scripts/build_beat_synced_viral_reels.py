import subprocess
import os
from pathlib import Path

def build_beat_synced_reel(track_cfg, clips, badges_dir, out_dir, brain_dir):
    name = track_cfg["name"]
    bpm = track_cfg["bpm"]
    start_drop = track_cfg["start_drop"]
    beats_per_cut = track_cfg["beats_per_cut"]
    cuts_per_chengyu = track_cfg["cuts_per_chengyu"]
    audio_file = track_cfg["file"]
    volume = track_cfg.get("volume", 0.90)

    beat_dur = 60.0 / bpm
    cut_dur = beat_dur * beats_per_cut
    chengyu_dur = cut_dur * cuts_per_chengyu
    total_cuts = 5 * cuts_per_chengyu
    total_dur = chengyu_dur * 5

    print(f"\n==================================================")
    print(f"🔥 Building Beat-Synced Reel: {name}")
    print(f"   BPM: {bpm} | Beat: {beat_dur:.4f}s | Cut: {cut_dur:.4f}s | Chengyu: {chengyu_dur:.4f}s | Total: {total_dur:.2f}s")
    print(f"==================================================")

    temp_dir = out_dir / f"temp_{track_cfg['id']}"
    temp_dir.mkdir(parents=True, exist_ok=True)

    # 1. Slice exact beat-synced video segments
    # Scene permutation cycle across 5 clips
    clip_order = [1, 2, 3, 4, 5]
    segment_files = []

    for i in range(total_cuts):
        # Permute clips dynamically
        clip_id = clip_order[i % 5]
        # Offset start time inside the 4s clip to keep motion fresh
        offset = 0.5 + ((i * 0.45) % 2.8)
        seg_out = temp_dir / f"seg_{i:02d}.mp4"

        # Apply subtle flash on the first frame of each cut for maximum beat impact
        vf = (
            f"scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30,"
            f"eq=brightness='if(lt(n,2), 0.12, 0.0)':contrast='if(lt(n,2), 1.15, 1.0)'"
        )

        cmd = [
            "ffmpeg", "-y",
            "-ss", f"{offset:.3f}",
            "-i", str(clips[clip_id]),
            "-t", f"{cut_dur:.4f}",
            "-vf", vf,
            "-c:v", "libx264", "-crf", "17", "-preset", "veryfast",
            "-an", str(seg_out)
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        segment_files.append(seg_out)

    # Concat video cuts
    concat_list = temp_dir / "concat_list.txt"
    with open(concat_list, "w") as f:
        for sf in segment_files:
            f.write(f"file '{sf.resolve()}'\n")

    raw_bg_mp4 = temp_dir / "raw_bg.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", str(concat_list),
        "-c", "copy", str(raw_bg_mp4)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    # 2. Slice audio track starting right on the downbeat drop
    temp_audio = temp_dir / "audio_synced.wav"
    audio_filter = f"atrim=start=0:end={total_dur:.4f},afade=t=in:st=0:d=0.15,afade=t=out:st={total_dur - 0.7:.3f}:d=0.7,volume={volume}"
    subprocess.run([
        "ffmpeg", "-y",
        "-ss", f"{start_drop:.3f}",
        "-i", str(audio_file),
        "-af", audio_filter,
        "-t", f"{total_dur:.4f}",
        str(temp_audio)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    # 3. Overlay Chengyu badges on exact beat intervals
    # Badge 1: 0 to chengyu_dur
    # Badge 2: chengyu_dur to 2*chengyu_dur, etc.
    filter_complex_video = (
        f"[0:v][1:v]overlay=0:0:enable='between(t, 0.0, {chengyu_dur:.4f})'[v1];"
        f"[v1][2:v]overlay=0:0:enable='between(t, {chengyu_dur:.4f}, {2*chengyu_dur:.4f})'[v2];"
        f"[v2][3:v]overlay=0:0:enable='between(t, {2*chengyu_dur:.4f}, {3*chengyu_dur:.4f})'[v3];"
        f"[v3][4:v]overlay=0:0:enable='between(t, {3*chengyu_dur:.4f}, {4*chengyu_dur:.4f})'[v4];"
        f"[v4][5:v]overlay=0:0:enable='between(t, {4*chengyu_dur:.4f}, {total_dur:.4f})'[vout]"
    )

    out_mp4 = out_dir / f"reel_beatsync_{track_cfg['id']}.mp4"
    brain_mp4 = brain_dir / f"reel_beatsync_{track_cfg['id']}.mp4"

    cmd_master = [
        "ffmpeg", "-y",
        "-i", str(raw_bg_mp4),
        "-i", str(badges_dir / "badge_1.png"),
        "-i", str(badges_dir / "badge_2.png"),
        "-i", str(badges_dir / "badge_3.png"),
        "-i", str(badges_dir / "badge_4.png"),
        "-i", str(badges_dir / "badge_5.png"),
        "-i", str(temp_audio),
        "-filter_complex", filter_complex_video,
        "-map", "[vout]",
        "-map", "6:a",
        "-c:v", "libx264", "-crf", "18", "-preset", "fast",
        "-c:a", "aac", "-b:a", "192k",
        "-t", f"{total_dur:.4f}",
        str(out_mp4)
    ]
    subprocess.run(cmd_master, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    print(f"✔ Rendered: {out_mp4} ({out_mp4.stat().st_size / 1e6:.2f} MB)")

    # Copy to brain dir
    subprocess.run(["cp", str(out_mp4), str(brain_mp4)], check=True)

def main():
    veo_dir = Path("content/07_cyberpunk_chengyu/renders_veo")
    badges_dir = Path("content/07_cyberpunk_chengyu/assets/badges")
    viral_dir = Path("content/07_cyberpunk_chengyu/assets/viral_tracks")
    out_dir = Path("content/07_cyberpunk_chengyu/final_reel")
    brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

    clips = {
        1: veo_dir / "veo_cut1_nathan_road.mp4",
        2: veo_dir / "veo_cut2_qiansimen.mp4",
        3: veo_dir / "veo_cut3_yanan.mp4",
        4: veo_dir / "veo_cut4_curves.mp4",
        5: veo_dir / "veo_cut5_rooftop.mp4"
    }

    tracks = [
        {
            "id": "dvrst_close_eyes",
            "name": "DVRST - Close Eyes (#1 Viral TikTok Drift Phonk)",
            "bpm": 128.0,
            "start_drop": 20.00,
            "beats_per_cut": 1,
            "cuts_per_chengyu": 5, # 5 beats = 2.34s per Chengyu
            "file": viral_dir / "dvrst_close_eyes.mp3",
            "volume": 0.88
        },
        {
            "id": "dxrk_rave",
            "name": "Dxrk ダーク - RAVE (Viral Brazilian Phonk Anthem)",
            "bpm": 145.0,
            "start_drop": 16.00,
            "beats_per_cut": 1,
            "cuts_per_chengyu": 6, # 6 beats = 2.48s per Chengyu
            "file": viral_dir / "dxrk_rave.mp3",
            "volume": 0.86
        },
        {
            "id": "interworld_metamorphosis",
            "name": "Interworld - Metamorphosis (Cyberpunk Montage Anthem)",
            "bpm": 140.0,
            "start_drop": 10.00,
            "beats_per_cut": 1,
            "cuts_per_chengyu": 6, # 6 beats = 2.57s per Chengyu
            "file": viral_dir / "interworld_metamorphosis.mp3",
            "volume": 0.88
        }
    ]

    for t in tracks:
        build_beat_synced_reel(t, clips, badges_dir, out_dir, brain_dir)

    print("\n🎉 ALL BEAT-SYNCED VIRAL REELS COMPLETED!")

if __name__ == "__main__":
    main()
