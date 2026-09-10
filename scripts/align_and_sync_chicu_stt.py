#!/usr/bin/env python3
import json
import os
import subprocess
import tempfile
from pathlib import Path
import requests

def load_api_key():
    for p in [Path.home() / '.env', Path('.env')]:
        if p.exists():
            with open(p) as f:
                for line in f:
                    if line.startswith('ELEVENLABS_API_KEY='):
                        return line.strip().split('=', 1)[1].strip('\"\'')
    return os.environ.get('ELEVENLABS_API_KEY')

api_key = load_api_key()
if not api_key:
    raise RuntimeError("ELEVENLABS_API_KEY not found!")

out_dir = Path("content/chicu_dialogue/stt_alignments")
out_dir.mkdir(parents=True, exist_ok=True)

cuts = [
    {"cut": 1, "video": "engine/public/chicu/renders/cut1_video.mp4", "expected": "佳佳！他要是出轨了！我真的必须喝醋吗？！"},
    {"cut": 2, "video": "engine/public/chicu/renders/cut2_video.mp4", "expected": "哈？！你在说什么胡话呀！"},
    {"cut": 3, "video": "engine/public/chicu/renders/cut3_video.mp4", "expected": "“吃醋”是指嫉妒！唐朝宰相夫人的典故！可不是让你真喝！"},
    {"cut": 4, "video": "engine/public/chicu/renders/cut4_video.mp4", "expected": "咦？！他！他居然在跟别的女生聊天？！"},
    {"cut": 5, "video": "engine/public/chicu/renders/cut5_video.mp4", "expected": "吨、吨、吨！我今天就要把这瓶醋全吃了！"},
]

results = {}

for item in cuts:
    cut_id = item["cut"]
    video_path = item["video"]
    print(f"\n=======================================================")
    print(f"Aligning Cut {cut_id} ({video_path})...")
    
    # Extract clean 16k wav for STT
    tmp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-i", video_path,
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        tmp_wav
    ]
    subprocess.run(cmd, check=True)
    
    url = "https://api.elevenlabs.io/v1/speech-to-text"
    headers = {"xi-api-key": api_key}
    data = {
        "model_id": "scribe_v1",
        "timestamps_granularity": "word"
    }
    
    with open(tmp_wav, "rb") as f:
        files = {"file": (Path(tmp_wav).name, f, "audio/wav")}
        r = requests.post(url, headers=headers, data=data, files=files, timeout=60)
        r.raise_for_status()
        stt_res = r.json()
    
    if os.path.exists(tmp_wav):
        os.remove(tmp_wav)
        
    save_path = out_dir / f"cut{cut_id}_stt_alignment.json"
    with open(save_path, "w", encoding="utf-8") as f:
        json.dump(stt_res, f, ensure_ascii=False, indent=2)
        
    print(f"Transcript: {stt_res.get('text')}")
    print(f"Audio duration: {stt_res.get('audio_duration_secs'):.3f}s")
    words = [w for w in stt_res.get("words", []) if w.get("type") == "word"]
    print(f"Detected {len(words)} words:")
    for w in words:
        print(f"  [{w.get('start'):.3f}s - {w.get('end'):.3f}s] {w.get('text')}")
        
    results[cut_id] = stt_res

print("\nAll cuts successfully aligned with ElevenLabs STT!")
