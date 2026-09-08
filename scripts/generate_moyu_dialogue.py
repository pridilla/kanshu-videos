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
    print("Error: ELEVENLABS_API_KEY not found")
    sys.exit(1)

OUTPUT_DIR = os.path.expanduser('~/Documents/fun/kanshu/videos/content/moyu_dialogue')
os.makedirs(OUTPUT_DIR, exist_ok=True)

VOICE_MAYA = "MBGgaJPW6debJHBqQsSJ"  # AImee - Sensual Calm
VOICE_JIA = "GSFvrPXzdN7bQvY4mEAd"   # Yuna - Cute & fantastic

LINES = [
    {
        "id": "cut1_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "text": "你又在摸鱼？！",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.2
    },
    {
        "id": "cut2_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "text": "摸……摸鱼？！我哪有摸鱼！",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.25
    },
    {
        "id": "cut3_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "text": "这里连水都没有，哪来的鱼啊？",
        "stability": 0.4,
        "similarity_boost": 0.75,
        "style": 0.2
    },
    {
        "id": "cut4_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "text": "傻瓜，摸鱼的意思是——不认真学习，偷偷偷懒！",
        "stability": 0.4,
        "similarity_boost": 0.75,
        "style": 0.15
    },
    {
        "id": "cut5_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "text": "我……我这不是偷懒！我的大脑在……休息！",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.25
    }
]

manifest = []

for line_item in LINES:
    line_id = line_item["id"]
    speaker = line_item["speaker"]
    voice_id = line_item["voice_id"]
    text = line_item["text"]
    
    print(f"Generating {line_id} ({speaker}): '{text}'...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    
    payload = {
        "text": text,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": line_item["stability"],
            "similarity_boost": line_item["similarity_boost"],
            "style": line_item.get("style", 0.0)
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
            
            mp3_path = os.path.join(OUTPUT_DIR, f"{line_id}.mp3")
            json_path = os.path.join(OUTPUT_DIR, f"{line_id}_alignment.json")
            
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
                
            print(f"  -> Saved {mp3_path} ({duration:.2f}s) & {json_path}")
            manifest.append({
                "id": line_id,
                "speaker": speaker,
                "text": text,
                "audio_file": mp3_path,
                "alignment_file": json_path,
                "duration": duration
            })
    except Exception as e:
        print(f"Error on {line_id}: {e}")

manifest_path = os.path.join(OUTPUT_DIR, "dialogue_manifest.json")
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

print(f"\nAll generated! Manifest saved to: {manifest_path}")
