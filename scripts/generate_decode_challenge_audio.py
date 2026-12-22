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

if not api_key:
    print("Error: ELEVENLABS_API_KEY not found in environment or ~/.env")
    sys.exit(1)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = PROJECT_ROOT / "content/16_decode_challenge"
PUBLIC_DIR = PROJECT_ROOT / "engine/public/decode_challenge"
OUT_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

# George - Warm, engaging, authoritative storyteller
VOICE_ID = "tnSpp4vdxKPjI9w0GnoV"

SCRIPT_TEXT = (
    "This Chinese sentence looks impossible. In twenty seconds, you'll read every word yourself. Watch. "
    "A tree's branches and roots morph into 木 (mù). Two trees make woods, 林 (lín). Three trees make a deep forest, 森 (sēn). "
    "Two walking legs become a person, 人 (rén). Lean that person against a tree, and you get 休 (xiū)—to rest. "
    "A roaring flame is 火 (huǒ), and three peaks are a mountain, 山 (shān). Together, 火山 (huǒshān) is literally fire mountain—a volcano! "
    "Turn an eye upright for 目 (mù), and put a hand above it to peer out: 看 (kàn)—to watch. "
    "Now read the top sentence yourself: Person rests, watching the forest volcano! "
    "And 看 (kàn), look, plus 书 (shū), book, is 看书 (kànshū)—reading books. Read Chinese from day one on Kanshu."
)

def main():
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps"
    payload = {
        "text": SCRIPT_TEXT,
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

    print("Requesting ElevenLabs eleven_v3 single-pass audio with timestamps...")
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode('utf-8'))

    audio_bytes = base64.b64decode(data["audio_base64"])
    raw_mp3 = PUBLIC_DIR / "narration_raw.mp3"
    with open(raw_mp3, "wb") as f:
        f.write(audio_bytes)

    alignment = data.get("alignment") or data.get("normalized_alignment")
    align_path = PUBLIC_DIR / "narration_raw_alignment.json"
    with open(align_path, "w", encoding="utf-8") as f:
        json.dump(alignment, f, indent=2, ensure_ascii=False)

    print(f"Saved raw audio to {raw_mp3} and alignment to {align_path}")

if __name__ == "__main__":
    main()
