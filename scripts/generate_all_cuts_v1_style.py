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
VOICE_YUNA = "GSFvrPXzdN7bQvY4mEAd"  # Used for high-energy anime projection

# Apply V1 style across all cuts:
# 1. Zero ellipses (...) that cause whisper drops
# 2. Exclamation marks & sharp punctuation for chest/head outward voice
# 3. Direct anime performance tags: [projecting voice outwards, loud, clear articulation]
# 4. stability: 0.22, style: 0.85
CUTS = [
    {
        "id": "cut1_maya",
        "speaker": "Maya",
        "voice_id": VOICE_YUNA,
        "prompt_text": "[loud anime girl, projecting voice outwards, shocked and high-pitched] 佳佳！他要是出轨了！我真的必须喝醋吗？！",
        "display_text": "佳佳！他要是出轨了！我真的必须喝醋吗？！",
        "english": "Jiajia! If he cheats! Do I REALLY have to drink vinegar?!",
        "stability": 0.22,
        "style": 0.85
    },
    {
        "id": "cut2_jia",
        "speaker": "Jia",
        "voice_id": VOICE_YUNA,
        "prompt_text": "[sharp witty anime girl, projecting voice outwards, loud scoffing tone] 哈？！你在说什么胡话呀！",
        "display_text": "哈？！你在说什么胡话呀！",
        "english": "Huh?! What kind of nonsense are you talking about?!",
        "stability": 0.22,
        "style": 0.85
    },
    {
        "id": "cut3_jia",
        "speaker": "Jia",
        "voice_id": VOICE_YUNA,
        "prompt_text": "[energetic anime explanation, loud and fast rhythmic delivery, projecting outwards] “吃醋”是指嫉妒！唐朝宰相夫人的典故！可不是让你真喝！",
        "display_text": "“吃醋”是指嫉妒！唐朝宰相夫人的典故！可不是让你真喝！",
        "english": "‘Eating vinegar’ means being jealous! It's a Tang dynasty story! Not an actual drink challenge!",
        "stability": 0.25,
        "style": 0.80
    },
    {
        "id": "cut4_maya",
        "speaker": "Maya",
        "voice_id": VOICE_YUNA,
        "prompt_text": "[sudden loud anime shock, gasped startled exclamation, high-pitched] 咦？！他！他居然在跟别的女生聊天？！",
        "display_text": "咦？！他！他居然在跟别的女生聊天？！",
        "english": "Wait?! He! He's chatting with another girl right now?!",
        "stability": 0.22,
        "style": 0.85
    },
    {
        "id": "cut5_maya",
        "speaker": "Maya",
        "voice_id": VOICE_YUNA,
        "prompt_text": "[loud determined anime protagonist battle cry, shouting heroically] 吨、吨、吨！我今天就要把这瓶醋全吃了！",
        "display_text": "吨、吨、吨！我今天就要把这瓶醋全吃了！",
        "english": "Gulp, gulp, gulp! I am going to eat this whole bottle of vinegar today!",
        "stability": 0.20,
        "style": 0.90
    }
]

manifest = []

for cut in CUTS:
    line_id = cut["id"]
    print(f"Generating {line_id} ({cut['speaker']})...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{cut['voice_id']}/with-timestamps"
    payload = {
        "text": cut["prompt_text"],
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": cut["stability"],
            "similarity_boost": 0.75,
            "style": cut["style"]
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
            dur = ends[-1] if ends else 0.0
        else:
            dur = 0.0
            
        print(f"  -> Saved {mp3_path} ({dur:.2f}s)")
        manifest.append({
            "id": line_id,
            "speaker": cut["speaker"],
            "text": cut["display_text"],
            "prompt_text": cut["prompt_text"],
            "english": cut["english"],
            "audio_file": mp3_path,
            "alignment_file": json_path,
            "duration": round(dur, 2)
        })

manifest_path = os.path.join(OUTPUT_DIR, "dialogue_manifest.json")
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

print("All cuts generated! Copying to engine public folder...")
