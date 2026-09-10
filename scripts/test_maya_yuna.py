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

if not api_key:
    print("Error: ELEVENLABS_API_KEY not found")
    sys.exit(1)

OUTPUT_DIR = os.path.expanduser('~/Documents/fun/kanshu/videos/content/chicu_dialogue')
VOICE_YUNA = "GSFvrPXzdN7bQvY4mEAd"

prompt_text = "[urgent high-energy anime girl, breathless startled question, crisp clear articulation] 佳佳！他要是出轨了……我真的必须喝醋吗？！"
display_text = "佳佳！他要是出轨了……我真的必须喝醋吗？！"
english = "Jiajia! If he cheats... do I REALLY have to drink vinegar?!"

print(f"Generating Cut 1 with Voice Yuna ({VOICE_YUNA})...")
url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_YUNA}/with-timestamps"

payload = {
    "text": prompt_text,
    "model_id": "eleven_v3",
    "voice_settings": {
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.55
    }
}

req = urllib.request.Request(
    url,
    data=json.dumps(payload).encode('utf-8'),
    headers={
        "xi-api-key": api_key,
        "Content-Type": "application/json"
    },
    method='POST'
)

with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    audio_base64 = data.get("audio_base64")
    alignment = data.get("alignment")
    
    mp3_path = os.path.join(OUTPUT_DIR, "cut1_maya_yuna.mp3")
    json_path = os.path.join(OUTPUT_DIR, "cut1_maya_yuna_alignment.json")
    
    if audio_base64:
        with open(mp3_path, "wb") as f:
            f.write(base64.b64decode(audio_base64))
            
    if alignment:
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(alignment, f, ensure_ascii=False, indent=2)
            
        ends = alignment.get("character_end_times_seconds", [])
        duration = ends[-1] if ends else 0.0
    else:
        duration = 0.0
        
    print(f"Generated successfully: {mp3_path} ({duration:.2f}s)")

