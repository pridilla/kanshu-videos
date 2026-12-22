import subprocess
import os
from pathlib import Path

def main():
    print("🚀 Rendering 3 Trending Modern/Sci-Fi Music Versions...")
    
    veo_dir = Path("content/07_cyberpunk_chengyu/renders_veo")
    badges_dir = Path("content/07_cyberpunk_chengyu/assets/badges")
    audio_dir = Path("content/07_cyberpunk_chengyu/assets/audio_candidates")
    out_dir = Path("content/07_cyberpunk_chengyu/final_reel")
    brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

    raw_bg = out_dir / "temp_segments" / "raw_bg_12s.mp4"
    if not raw_bg.exists():
        raise FileNotFoundError(f"Missing background video: {raw_bg}")

    badge1 = badges_dir / "badge_1.png"
    badge2 = badges_dir / "badge_2.png"
    badge3 = badges_dir / "badge_3.png"
    badge4 = badges_dir / "badge_4.png"
    badge5 = badges_dir / "badge_5.png"

    tracks = [
        {
            "id": "phonk_drift",
            "title": "Drift Phonk (Night Drive)",
            "file": audio_dir / "night_drive_phonk.mp3",
            "start": "00:00:15.0", # Punchy drop section
            "volume": 0.90,
            "output_name": "reel_version_phonk.mp4"
        },
        {
            "id": "cyberpunk_electro",
            "title": "Dark Cyberpunk Electro",
            "file": audio_dir / "dark_cyberpunk_electro.mp3",
            "start": "00:00:10.0", # Heavy saw synth drop
            "volume": 0.88,
            "output_name": "reel_version_cyberpunk.mp4"
        },
        {
            "id": "viral_phonk",
            "title": "Viral Anthem Phonk",
            "file": audio_dir / "worth_nothing_phonk.mp3",
            "start": "00:00:20.0", # Iconic vocal/bass drop
            "volume": 0.88,
            "output_name": "reel_version_viral.mp4"
        }
    ]

    filter_complex_video = (
        "[0:v][1:v]overlay=0:0:enable='between(t,0.0,2.4)'[v1];"
        "[v1][2:v]overlay=0:0:enable='between(t,2.4,4.8)'[v2];"
        "[v2][3:v]overlay=0:0:enable='between(t,4.8,7.2)'[v3];"
        "[v3][4:v]overlay=0:0:enable='between(t,7.2,9.6)'[v4];"
        "[v4][5:v]overlay=0:0:enable='between(t,9.6,12.0)'[vout]"
    )

    for trk in tracks:
        print(f"\n🎵 Compositing: {trk['title']}...")
        dest_mp4 = out_dir / trk["output_name"]
        brain_mp4 = brain_dir / trk["output_name"]

        # Audio filter: extract 12s from start point, apply volume and smooth fade out
        audio_filter = f"atrim=start=0:end=12,afade=t=in:st=0:d=0.2,afade=t=out:st=11.2:d=0.8,volume={trk['volume']}"

        # First prepare 12s trimmed audio
        temp_audio = out_dir / f"temp_{trk['id']}.wav"
        subprocess.run([
            "ffmpeg", "-y",
            "-ss", trk["start"],
            "-i", str(trk["file"]),
            "-af", audio_filter,
            "-t", "12.0",
            str(temp_audio)
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

        # Mux with video + badges
        cmd = [
            "ffmpeg", "-y",
            "-i", str(raw_bg),
            "-i", str(badge1),
            "-i", str(badge2),
            "-i", str(badge3),
            "-i", str(badge4),
            "-i", str(badge5),
            "-i", str(temp_audio),
            "-filter_complex", filter_complex_video,
            "-map", "[vout]",
            "-map", "6:a",
            "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
            "-c:a", "aac", "-b:a", "192k",
            "-t", "12.0",
            str(dest_mp4)
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        print(f"✔ Rendered {trk['output_name']} ({dest_mp4.stat().st_size / 1e6:.2f} MB)")

        # Copy to brain dir
        subprocess.run(["cp", str(dest_mp4), str(brain_mp4)], check=True)

    print("\n🎉 All 3 trending music versions successfully rendered!")

if __name__ == "__main__":
    main()
