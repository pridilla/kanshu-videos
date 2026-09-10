#!/usr/bin/env python3
import os
import sys
import json
import base64
import urllib.request

env_path = os.path.expanduser('~/.env')
api_key = None
if os.path.exists(env_path):
    with open(env_path, 'r') as f:
        for line in f:
            if line.startswith('ELEVENLABS_API_KEY='):
                api_key = line.split('=', 1)[1].strip().strip('\"\'')
                break

if not api_key:
    api_key = os.environ.get('ELEVENLABS_API_KEY')

OUTPUT_DIR = os.path.expanduser('~/Documents/fun/kanshu/videos/content/chicu_dialogue')
VOICE_YUNA = "GSFvrPXzdN7bQvY4mEAd"

tests = [
    {
        "name": "yuna_v1_projected_shout",
        # Explicitly commanding loud outward projection and remove the ellipses that trigger whisper decrescendos
        "text": "[loud anime girl, projecting voice outwards, shocked and high-pitched] 佳佳！他要是出轨了！我真的必须喝醋吗？！",
        "stability": 0.22,
        "style": 0.85
    },
    {
        "name": "yuna_v2_screaming_panic",
        # Full theatrical panic with punctuation pacing
        "text": "[shouting anime protagonist, high energy, loud broadcast voice] 佳佳！！他要是出轨了，我真的必须喝醋吗？！",
        "stability": 0.18,
        "style": 0.90
    },
    {
        "name": "yuna_v3_direct_seiyuu",
        # Explicit seiyuu directive
        "text": "[Japanese anime voice actress, loud theatrical delivery, projecting loudly] 佳佳！他要是出轨了！我真的必须喝醋吗？！",
        "stability": 0.25,
        "style": 0.80
    }
]

for t in tests:
    print(f"Testing {t['name']}...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_YUNA}/with-timestamps"
    payload = {
        "text": t["text"],
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": t["stability"],
            "similarity_boost": 0.75,
            "style": t["style"]
        }
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={"xi-api-key": api_key, "Content-Type": "application/json"},
        method='POST'
    )
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        mp3_path = os.path.join(OUTPUT_DIR, f"{t['name']}.mp3")
        with open(mp3_path, "wb") as f:
            f.write(base64.b64decode(data["audio_base64"]))
        ends = data.get("alignment", {}).get("character_end_times_seconds", [])
        dur = ends[-1] if ends else 0.0
        print(f"  -> {mp3_path} ({dur:.2f}s)")

print("Done! Copying to engine public folder...")
