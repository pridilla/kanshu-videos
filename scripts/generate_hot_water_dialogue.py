#!/usr/bin/env python3
import os
import sys
import json
import base64
import urllib.request
from pathlib import Path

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
    print("Error: ELEVENLABS_API_KEY not found in ~/.env or environment")
    sys.exit(1)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = PROJECT_ROOT / "content" / "hot_water_dialogue"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Character Voices:
# Maya: AImee (MBGgaJPW6debJHBqQsSJ)
# Jia: Amy (bhJUNIXWQQ94l8eI2VUf - Native Beijing Mandarin)
VOICE_MAYA = "MBGgaJPW6debJHBqQsSJ"
VOICE_JIA = "bhJUNIXWQQ94l8eI2VUf"

LINES = [
    {
        "id": "cut1_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "阿嚏！头好疼，我是不是感冒了？",
        "display_text": "阿嚏！头好疼，我是不是感冒了？",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.65,
        "speed": 0.7,
        "english": "Achoo! My head hurts... did I catch a cold?"
    },
    {
        "id": "cut2_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[stern commanding delivery, loud and clear throughout, projecting voice, urgent authority] 快！趁热喝！多喝热水！",
        "display_text": "快！趁热喝！多喝热水！",
        "stability": 0.45,
        "similarity_boost": 0.80,
        "style": 0.60,
        "speed": 0.85,
        "english": "Quick! Drink it while it's hot! Drink more hot water!"
    },
    {
        "id": "cut3_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "可是，这里面连药都没有，就是开水啊！",
        "display_text": "可是，这里面连药都没有，就是开水啊！",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.70,
        "speed": 0.7,
        "english": "Wait... there's not even medicine in this, it's just boiling water!"
    },
    {
        "id": "cut4_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[sharp, high head voice, rhythmic witty anime breakdown] 头疼喝热水，胃疼喝热水，就算你失恋了，也必须喝热水！",
        "display_text": "头疼喝热水，胃疼喝热水，就算你失恋了，也必须喝热水！",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.70,
        "speed": 1.0,
        "english": "Headache? Hot water. Stomach ache? Hot water. Even if you get dumped, DRINK HOT WATER!"
    },
    {
        "id": "cut5_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "所以，热水是魔法药水吗？",
        "display_text": "所以，热水是魔法药水吗？",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.65,
        "speed": 0.7,
        "english": "So... hot water is a magic potion?"
    }
]

manifest = []

for line_item in LINES:
    line_id = line_item["id"]
    speaker = line_item["speaker"]
    voice_id = line_item["voice_id"]
    prompt_text = line_item["prompt_text"]
    display_text = line_item["display_text"]
    
    print(f"Generating {line_id} ({speaker}) [speed={line_item['speed']}]...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    
    payload = {
        "text": prompt_text,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": line_item["stability"],
            "similarity_boost": line_item["similarity_boost"],
            "style": line_item["style"],
            "speed": line_item["speed"]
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
    
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            audio_base64 = data.get("audio_base64")
            alignment = data.get("alignment")
            
            mp3_path = OUTPUT_DIR / f"{line_id}.mp3"
            json_path = OUTPUT_DIR / f"{line_id}_alignment.json"
            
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
                
            print(f"  -> Saved {mp3_path.name} ({duration:.2f}s)")
            manifest.append({
                "id": line_id,
                "speaker": speaker,
                "text": display_text,
                "prompt_text": prompt_text,
                "english": line_item["english"],
                "audio_file": str(mp3_path),
                "alignment_file": str(json_path),
                "duration": round(duration, 2)
            })
    except Exception as e:
        print(f"Error generating {line_id}: {e}")
        if hasattr(e, 'read'):
            print(e.read().decode('utf-8'))

manifest_path = OUTPUT_DIR / "dialogue_manifest.json"
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

print(f"\nManifest saved to: {manifest_path}")
