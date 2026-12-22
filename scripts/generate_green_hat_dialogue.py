#!/usr/bin/env python3
import os
import sys
import json
import base64
import urllib.request
import re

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

OUTPUT_DIR = os.path.expanduser('~/Documents/fun/kanshu/videos/content/green_hat_dialogue')
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Archetypes:
# Maya: AImee (MBGgaJPW6debJHBqQsSJ) - High-pitched cute panic, expressive squeaks, gasps
# Jia: Yuna (GSFvrPXzdN7bQvY4mEAd) - Sharp, playful, high-placement head voice, teasing cadence
VOICE_MAYA = "MBGgaJPW6debJHBqQsSJ"
VOICE_JIA = "GSFvrPXzdN7bQvY4mEAd"

LINES = [
    {
        "id": "cut1_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[panicked, aggressive fast whisper-shout, high head voice] 小雅，你疯了吗？！绝对不能送绿帽子！",
        "display_text": "小雅，你疯了吗？！绝对不能送绿帽子！",
        "stability": 0.30,
        "similarity_boost": 0.75,
        "style": 0.70,
        "english": "Maya, are you crazy?! You absolutely cannot gift a green hat!"
    },
    {
        "id": "cut2_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[confused, cute anime pout, slightly offended] 为什么？他最喜欢绿色啊！",
        "display_text": "为什么？他最喜欢绿色啊！",
        "stability": 0.30,
        "similarity_boost": 0.75,
        "style": 0.70,
        "english": "Why? Green is his favorite color!"
    },
    {
        "id": "cut3_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[serious, low intense whisper, slow build up to shock] 在中国，‘戴绿帽子’的意思是……你背叛了他！",
        "display_text": "在中国，‘戴绿帽子’的意思是……你背叛了他！",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.75,
        "english": "In China, 'wearing a green hat' means... you cheated on him!"
    },
    {
        "id": "cut4_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[sudden high-pitched anime gasp, sheer panic and terror] 啊？！那我刚刚已经寄出去了！",
        "display_text": "啊？！那我刚刚已经寄出去了！",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.80,
        "english": "Ah?! But I just mailed it!"
    },
    {
        "id": "cut5_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[facepalm, exhausted anime sigh, deadpan despair] 完了，他现在肯定在哭。",
        "display_text": "完了，他现在肯定在哭。",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.60,
        "english": "It's over, he's definitely crying right now."
    }
]

manifest = []

for line_item in LINES:
    line_id = line_item["id"]
    speaker = line_item["speaker"]
    voice_id = line_item["voice_id"]
    prompt_text = line_item["prompt_text"]
    display_text = line_item["display_text"]
    
    print(f"Generating {line_id} ({speaker}) with anime prompts & style={line_item['style']}...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    
    payload = {
        "text": prompt_text,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": line_item["stability"],
            "similarity_boost": line_item["similarity_boost"],
            "style": line_item["style"]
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
                
            print(f"  -> Saved {mp3_path} ({duration:.2f}s)")
            manifest.append({
                "id": line_id,
                "speaker": speaker,
                "text": display_text,
                "prompt_text": prompt_text,
                "english": line_item["english"],
                "audio_file": mp3_path,
                "alignment_file": json_path,
                "duration": round(duration, 2)
            })
    except Exception as e:
        print(f"Error generating {line_id}: {e}")

manifest_path = os.path.join(OUTPUT_DIR, "dialogue_manifest.json")
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

print(f"\\nManifest saved to: {manifest_path}")
