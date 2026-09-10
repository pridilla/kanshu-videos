#!/usr/bin/env python3
import os
import subprocess
import json

# Cuts definition: start trim offset and exact durations
cuts_info = {
    "cut1": {
        "audio_in": "content/chicu_dialogue/cut1_maya.mp3",
        "keyframe": "content/chicu_dialogue/keyframes/cut1_maya_keyframe.jpg",
        "start_offset": 0.55,
        "duration": 4.34,
        "zoom": "scale=1080:1920,zoompan=z='min(zoom+0.0006,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=105:s=1080x1920:fps=24"
    },
    "cut2": {
        "audio_in": "content/chicu_dialogue/cut2_jia.mp3",
        "keyframe": "content/chicu_dialogue/keyframes/cut2_jia_keyframe.jpg",
        "start_offset": 0.0,
        "duration": 2.48,
        "zoom": "scale=1080:1920,zoompan=z='min(zoom+0.0008,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=60:s=1080x1920:fps=24"
    },
    "cut3": {
        "audio_in": "content/chicu_dialogue/cut3_jia.mp3",
        "keyframe": "content/chicu_dialogue/keyframes/cut3_twoshot_keyframe.jpg",
        "start_offset": 0.70,
        "duration": 5.14,
        "zoom": "scale=1080:1920,zoompan=z='min(zoom+0.0004,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=124:s=1080x1920:fps=24"
    },
    "cut4": {
        "audio_in": "content/chicu_dialogue/cut4_maya.mp3",
        "keyframe": "content/chicu_dialogue/keyframes/cut4_maya_keyframe.jpg",
        "start_offset": 0.97,
        "duration": 4.16,
        "zoom": "scale=1080:1920,zoompan=z='min(zoom+0.0010,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=100:s=1080x1920:fps=24"
    },
    "cut5": {
        "audio_in": "content/chicu_dialogue/cut5_maya.mp3",
        "keyframe": "content/chicu_dialogue/keyframes/cut5_maya_keyframe.jpg",
        "start_offset": 0.56,
        "duration": 4.80,
        "zoom": "scale=1080:1920,zoompan=z='min(zoom+0.0008,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=116:s=1080x1920:fps=24"
    }
}

os.makedirs("engine/public/chicu/renders", exist_ok=True)
os.makedirs("content/chicu_dialogue/renders", exist_ok=True)

for cut_id, info in cuts_info.items():
    audio_out = f"engine/public/chicu/{cut_id}_trimmed.mp3"
    video_out = f"engine/public/chicu/renders/{cut_id}_video.mp4"
    
    # 1. Trim audio to align starting transient
    cmd_audio = [
        "ffmpeg", "-y",
        "-ss", str(info["start_offset"]),
        "-t", str(info["duration"]),
        "-i", info["audio_in"],
        "-c:a", "libmp3lame", "-b:a", "192k",
        audio_out
    ]
    subprocess.run(cmd_audio, check=True)
    
    # 2. Render dynamic anime video cut with stepped 12fps cadence filter
    # loop keyframe image, apply subtle dynamic camera zoom, apply stepped 12fps filter
    cmd_video = [
        "ffmpeg", "-y",
        "-loop", "1",
        "-i", info["keyframe"],
        "-t", str(info["duration"]),
        "-vf", f"{info['zoom']},fps=12,fps=24",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "24",
        video_out
    ]
    subprocess.run(cmd_video, check=True)
    print(f"Rendered {cut_id} video: {video_out} ({info['duration']}s)")

print("All cut audios and videos rendered!")
