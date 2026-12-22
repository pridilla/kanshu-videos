#!/usr/bin/env python3
import os
import sys
import json
import base64
import urllib.request
from pathlib import Path

env_path = os.path.expanduser('~/.env')
api_key = os.environ.get('ELEVENLABS_API_KEY')
if not api_key and os.path.exists(env_path):
    with open(env_path, 'r') as f:
        for line in f:
            if line.startswith('ELEVENLABS_API_KEY='):
                api_key = line.split('=', 1)[1].strip().strip('"\'')
                break

PUBLIC_DIR = Path(__file__).resolve().parent.parent / "engine/public/decode_challenge"
VOICE_ID = "tnSpp4vdxKPjI9w0GnoV"

def main():
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps"
    payload = {
        "text": "Two trees make woods, 林 (lín). Three trees make a deep forest, sēn. Two walking legs",
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": 0.42,
            "similarity_boost": 0.80,
            "style": 0.35
        }
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        method="POST"
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode('utf-8'))

    with open(PUBLIC_DIR / "sen_patch.mp3", "wb") as f:
        f.write(base64.b64decode(data["audio_base64"]))
    with open(PUBLIC_DIR / "sen_patch_alignment.json", "w", encoding="utf-8") as f:
        json.dump(data.get("alignment") or data.get("normalized_alignment"), f, indent=2, ensure_ascii=False)
    print("Saved sen_patch.mp3 and sen_patch_alignment.json")

if __name__ == "__main__":
    main()
