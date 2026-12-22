#!/usr/bin/env python3
import os
import sys
import glob
import json
import tempfile
import subprocess
import requests
from pathlib import Path

def load_api_key():
    env_path = os.path.expanduser("~/.env")
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line.startswith("ELEVENLABS_API_KEY=") or line.startswith("ELEVEN_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip("\"'")
                    while "ELEVENLABS_API_KEY=" in val or "ELEVEN_API_KEY=" in val:
                        val = val.replace("ELEVENLABS_API_KEY=", "").replace("ELEVEN_API_KEY=", "").strip().strip("\"'")
                    return val
    return os.environ.get("ELEVENLABS_API_KEY")

api_key = load_api_key()
if not api_key:
    print("❌ ELEVENLABS_API_KEY not found!")
    sys.exit(1)

# Find input file
input_pattern = "/Users/peterridilla/Downloads/*Lidick*m4a"
matches = glob.glob(input_pattern)
if not matches:
    print("❌ Input file not found in Downloads!")
    sys.exit(1)
input_audio = matches[0]
print(f"🎤 Input recording found: {input_audio}")

base_dir = Path(__file__).resolve().parent
audio_dir = base_dir / "audio"
audio_dir.mkdir(parents=True, exist_ok=True)

# Copy source audio locally for archiving
user_orig_wav = audio_dir / "user_recording_raw.wav"
subprocess.run([
    "ffmpeg", "-y", "-i", input_audio,
    "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "1",
    str(user_orig_wav)
], check=True, capture_output=True)
print(f"📁 Archived clean mono WAV: {user_orig_wav}")

# 1. Speech to Speech
voice_id = "MBGgaJPW6debJHBqQsSJ"  # AImee
model_id = "eleven_multilingual_sts_v2"
voice_settings = {
    "stability": 0.45,
    "similarity_boost": 0.80,
    "style": 0.30,
    "use_speaker_boost": True
}

print(f"\n🔄 Running ElevenLabs Speech-to-Speech (voice={voice_id}, model={model_id})...")

# Convert input to mp3 for upload
tmp_mp3 = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
tmp_mp3.close()
subprocess.run([
    "ffmpeg", "-y", "-i", str(user_orig_wav),
    "-vn", "-acodec", "libmp3lame", "-ar", "44100", "-ac", "1", "-q:a", "2",
    tmp_mp3.name
], check=True, capture_output=True)

api_url = f"https://api.elevenlabs.io/v1/speech-to-speech/{voice_id}"
headers = {
    "xi-api-key": api_key,
    "Accept": "audio/mpeg"
}
data = {
    "model_id": model_id,
    "voice_settings": json.dumps(voice_settings)
}

with open(tmp_mp3.name, "rb") as f:
    files = {"audio": ("input.mp3", f, "audio/mpeg")}
    resp = requests.post(api_url, headers=headers, data=data, files=files, timeout=180)

if os.path.exists(tmp_mp3.name):
    os.unlink(tmp_mp3.name)

if resp.status_code != 200:
    print(f"❌ S2S API Error {resp.status_code}: {resp.text}")
    sys.exit(1)

raw_s2s_mp3 = audio_dir / "slovakia_inequality_s2s_aimee_raw.mp3"
with open(raw_s2s_mp3, "wb") as f:
    f.write(resp.content)
print(f"✅ S2S raw voice generated: {raw_s2s_mp3} ({len(resp.content)/1024:.1f} KB)")

# 2. Master with TikTok polish
tiktok_filter = (
    "equalizer=f=90:width_type=h:width=180:g=3,"
    "equalizer=f=3500:width_type=o:width=2:g=2,"
    "equalizer=f=12000:width_type=o:width=2:g=1.5,"
    "equalizer=f=7000:width_type=o:width=1:g=-2,"
    "acompressor=threshold=-18dB:ratio=3:attack=3:release=60:makeup=2,"
    "alimiter=limit=0.95:level=true,"
    "loudnorm=I=-14:TP=-1.5:LRA=11"
)

polished_wav = audio_dir / "slovakia_inequality_s2s_aimee_polished.wav"
subprocess.run([
    "ffmpeg", "-y", "-i", str(raw_s2s_mp3),
    "-af", tiktok_filter,
    "-ar", "48000", "-ac", "2",
    str(polished_wav)
], check=True, capture_output=True)

polished_mp3 = audio_dir / "slovakia_inequality_s2s_aimee_polished.mp3"
subprocess.run([
    "ffmpeg", "-y", "-i", str(polished_wav),
    "-c:a", "libmp3lame", "-b:a", "192k",
    str(polished_mp3)
], check=True, capture_output=True)
print(f"✨ TikTok-polished broadcast audio saved: {polished_mp3}")

# 3. Speech-to-Text Alignment with ElevenLabs Scribe
print(f"\n📝 Running Speech-to-Text Alignment via ElevenLabs Scribe...")
stt_url = "https://api.elevenlabs.io/v1/speech-to-text"
stt_headers = {"xi-api-key": api_key}
stt_data = {
    "model_id": "scribe_v1",
    "timestamps_granularity": "word"
}

with open(polished_mp3, "rb") as f:
    files = {"file": ("audio.mp3", f, "audio/mpeg")}
    r = requests.post(stt_url, headers=stt_headers, data=stt_data, files=files, timeout=90)

if r.status_code != 200:
    print(f"❌ STT Error {r.status_code}: {r.text}")
    sys.exit(1)

stt_res = r.json()
alignment_json_path = audio_dir / "slovakia_inequality_s2s_alignment.json"
with open(alignment_json_path, "w", encoding="utf-8") as f:
    json.dump(stt_res, f, ensure_ascii=False, indent=2)
print(f"✅ STT Alignment saved: {alignment_json_path}")

transcript = stt_res.get("text", "")
print(f"\n📖 Transcript:\n{transcript}\n")

# 4. Generate SRT subtitles
def format_time(t):
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    sec = int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"

words = [w for w in stt_res.get("words", []) if w.get("type") == "word"]
print(f"Detected {len(words)} aligned words.")

srt_lines = []
chunk_size = 3  # 3 words per subtitle block for dynamic TikTok text
for idx in range(0, len(words), chunk_size):
    chunk = words[idx:idx+chunk_size]
    txt = " ".join(w["text"] for w in chunk)
    st = chunk[0]["start"]
    et = chunk[-1]["end"]
    sub_idx = idx // chunk_size + 1
    srt_lines.append(f"{sub_idx}\n{format_time(st)} --> {format_time(et)}\n{txt}\n")

srt_path = audio_dir / "slovakia_inequality_s2s_subtitles.srt"
with open(srt_path, "w", encoding="utf-8") as f:
    f.write("\n".join(srt_lines))
print(f"✅ Generated SRT subtitles: {srt_path}")

# Duration check
d_raw = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(polished_mp3)]).decode().strip()
print(f"\n🏁 Finished! Polished audio duration: {float(d_raw):.2f}s")
