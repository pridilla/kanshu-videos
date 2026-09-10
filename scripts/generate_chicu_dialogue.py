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

OUTPUT_DIR = os.path.expanduser('~/Documents/fun/kanshu/videos/content/chicu_dialogue')
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Archetypes:
# Maya: AImee (MBGgaJPW6debJHBqQsSJ) - High-pitched cute panic, expressive squeaks, gasps
# Jia: Yuna (GSFvrPXzdN7bQvY4mEAd) - Sharp, playful, high-placement head voice, teasing cadence
VOICE_MAYA = "MBGgaJPW6debJHBqQsSJ"
VOICE_JIA = "GSFvrPXzdN7bQvY4mEAd"

LINES = [
    {
        "id": "cut1_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[panicked anime gasp, cute trembling tearful squeak] 佳佳！呜呜呜——！！失恋真的要喝下一整瓶醋吗？！",
        "display_text": "佳佳！呜呜呜——！！失恋真的要喝下一整瓶醋吗？！",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.75,
        "english": "Jiajia! Wahhh... do you really have to drink a whole bottle of vinegar after getting dumped?!"
    },
    {
        "id": "cut2_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[sharp, playful anime scoff, high head voice, teasing tone] 哈？！你在说什么胡话呀！",
        "display_text": "哈？！你在说什么胡话呀！",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.70,
        "english": "Huh?! What kind of nonsense are you talking about?!"
    },
    {
        "id": "cut3_jia",
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[energetic witty anime delivery, fast rhythmic breakdown] “吃醋”是指嫉妒！唐朝宰相夫人的典故，可不是让你真喝！",
        "display_text": "“吃醋”是指嫉妒！唐朝宰相夫人的典故，可不是让你真喝！",
        "stability": 0.32,
        "similarity_boost": 0.75,
        "style": 0.70,
        "english": "‘Eating vinegar’ means being jealous! It's an ancient Tang dynasty story, not an actual drink challenge!"
    },
    {
        "id": "cut4_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[sudden gasp, high-pitched anime shock, flustered fury] 咦？！他……他居然在跟别的女生聊天？！",
        "display_text": "咦？！他……他居然在跟别的女生聊天？！",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.75,
        "english": "Wait?! He... he's chatting with another girl right now?!"
    },
    {
        "id": "cut5_maya",
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[dramatic anime protagonist battle cry, determined high squeak] 吨、吨、吨！我——我今天就要把这瓶醋全吃了！",
        "display_text": "吨、吨、吨！我——我今天就要把这瓶醋全吃了！",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.80,
        "english": "Gulp, gulp, gulp! I am going to eat this whole bottle of vinegar today!"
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

print(f"\nManifest saved to: {manifest_path}")
