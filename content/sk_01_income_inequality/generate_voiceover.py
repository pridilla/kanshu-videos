#!/usr/bin/env python3
import os
import sys
import json
import base64
import subprocess
import urllib.request

# Find ELEVENLABS_API_KEY from ~/.env safely
env_path = os.path.expanduser('~/.env')
api_key = None

if os.path.exists(env_path):
    with open(env_path, 'r') as f:
        for line in f:
            line = line.strip()
            if line.startswith('ELEVENLABS_API_KEY=') or line.startswith('ELEVEN_API_KEY='):
                val = line.split('=', 1)[1].strip().strip('"\'')
                while 'ELEVENLABS_API_KEY=' in val or 'ELEVEN_API_KEY=' in val:
                    val = val.replace('ELEVENLABS_API_KEY=', '').replace('ELEVEN_API_KEY=', '').strip().strip('"\'')
                api_key = val
                break

if not api_key:
    api_key = os.environ.get("ELEVENLABS_API_KEY")

if not api_key:
    print("Error: ELEVENLABS_API_KEY not found in ~/.env or environment")
    sys.exit(1)

voice_id = "MBGgaJPW6debJHBqQsSJ"  # AImee - Sensual Calm
url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"

text_script = (
    "Slovensko má obrovský problém s príjmovou nerovnosťou. "
    "Máme jej totiž zúfalo, ale zúfalo málo. "
    "Ekonómovia merajú nerovnosť takzvaným Giniho koeficientom. "
    "Nula znamená, že všetci zarábajú na cent rovnako. "
    "Sto znamená, že jeden človek vlastní úplne všetko. "
    "A hádaj, kde je Slovensko? "
    "Rok čo rok sme podľa Eurostatu na úplnom čele Európskej únie. "
    "Máme jednu z najnižších príjmových nerovností na celom svete. "
    "Znie to ako sociálny raj? Ani náhodou. "
    "Znamená to rovnosť v chudobe. "
    "Keď štát zoberie každému, kto vytŕča z radu, špičkoví lekári, vedci a podnikatelia jednoducho zbalia kufre a odídu do Česka alebo Rakúska. "
    "Takže keď ti nabudúce nejaký politik bude tvrdiť, že Slovensko potrebuje viac prerozdeľovania a vyššie dane pre spravodlivosť – "
    "buď netuší, o čom hovorí, alebo ti bezostyšne klame, aby ti vytiahol ďalšie peniaze z vrecka. "
    "Mali by sme brať úspešným ešte viac, alebo konečne nechať ľudí zarobiť? Napíš do komentára."
)

models_to_try = ["eleven_multilingual_v2", "eleven_turbo_v2_5"]

base_dir = os.path.dirname(os.path.abspath(__file__))
output_audio_path = os.path.join(base_dir, "audio", "slovakia_inequality_aimee_raw.mp3")
output_json_path = os.path.join(base_dir, "audio", "slovakia_inequality_aimee_alignment.json")
output_fast_audio_path = os.path.join(base_dir, "audio", "slovakia_inequality_aimee_1.15x.mp3")

os.makedirs(os.path.join(base_dir, "audio"), exist_ok=True)

success = False
for model_id in models_to_try:
    print(f"Generating ElevenLabs audio with model: {model_id}, voice: {voice_id} (AImee)...")
    payload = {
        "text": text_script,
        "model_id": model_id,
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.75,
            "style": 0.15
        }
    }
    data = json.dumps(payload).encode('utf-8')
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json"
    }
    req = urllib.request.Request(url, data=data, headers=headers, method='POST')
    try:
        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                res_data = json.loads(response.read().decode('utf-8'))
                audio_base64 = res_data.get('audio_base64')
                alignment = res_data.get('alignment')

                if audio_base64:
                    with open(output_audio_path, 'wb') as f:
                        f.write(base64.b64decode(audio_base64))
                    print(f"✅ Saved raw audio to: {output_audio_path}")

                if alignment:
                    with open(output_json_path, 'w', encoding='utf-8') as f:
                        json.dump(alignment, f, indent=2, ensure_ascii=False)
                    print(f"✅ Saved alignment metadata to: {output_json_path}")

                cmd = [
                    'ffmpeg', '-y',
                    '-i', output_audio_path,
                    '-filter:a', 'atempo=1.15',
                    '-c:a', 'mp3',
                    '-b:a', '192k',
                    output_fast_audio_path
                ]
                res = subprocess.run(cmd, capture_output=True, text=True)
                if res.returncode == 0:
                    print(f"✅ Generated TikTok-optimized pace (1.15x) to: {output_fast_audio_path}")
                else:
                    print(f"⚠️ ffmpeg notice: {res.stderr}")

                success = True
                break
            else:
                print(f"API returned status code {response.status} for model {model_id}")
    except urllib.error.HTTPError as e:
        err_body = e.read().decode('utf-8')
        print(f"HTTPError with model {model_id}: {e.code} - {err_body}")
    except Exception as e:
        print(f"Exception with model {model_id}: {e}")

if not success:
    print("❌ Failed to generate audio.")
    sys.exit(1)
