#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""
ElevenLabs Speech-to-Speech + TikTok Audio Polish
---------------------------------------------------
Usage:
  uv run scripts/speech_to_speech.py -i <input_audio> -o <output_wav> [-v <voice_id>]

Takes any audio/video file, sends it to ElevenLabs S2S to convert the voice,
then applies a TikTok-optimised dry broadcast mastering filter chain
(+3dB bass warmth, +2dB presence, air, de-esser, compressor, -14 LUFS loudness).
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile
import requests

# ── Config ────────────────────────────────────────────────────────────────────
DEFAULT_VOICE_ID = "MBGgaJPW6debJHBqQsSJ"   # AImee – Sensual Calm young female
MODEL_ID         = "eleven_multilingual_sts_v2"

VOICE_SETTINGS = {
    "stability":        0.45,   # natural expressiveness
    "similarity_boost": 0.80,   # closely mirrors driving video cadence & timing
    "style":            0.30,   # subtle vocal nuance
    "use_speaker_boost": True,  # crisp, present studio sound
}

# TikTok ffmpeg audio filter chain (NO reverb — dry & upfront broadcast mastering)
TIKTOK_FILTER = (
    "equalizer=f=90:width_type=h:width=180:g=3,"     # bass warmth
    "equalizer=f=3500:width_type=o:width=2:g=2,"     # presence
    "equalizer=f=12000:width_type=o:width=2:g=1.5,"  # air / openness
    "equalizer=f=7000:width_type=o:width=1:g=-2,"    # de-esser
    "acompressor=threshold=-18dB:ratio=3:attack=3:release=60:makeup=2,"
    "alimiter=limit=0.95:level=true,"                # hard limiter
    "loudnorm=I=-14:TP=-1.5:LRA=11"                  # TikTok loudness target
)
# ─────────────────────────────────────────────────────────────────────────────


def load_api_key() -> str:
    env_path = os.path.expanduser("~/.env")
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line.startswith("ELEVENLABS_API_KEY="):
                    return line.split("=", 1)[1].strip().strip("\"'")
    key = os.environ.get("ELEVENLABS_API_KEY", "")
    if key:
        return key
    print("❌ ELEVENLABS_API_KEY not found in ~/.env or environment.")
    sys.exit(1)


def to_mp3(input_path: str) -> str:
    """Convert any audio/video file to a clean 44.1 kHz mono MP3 for the API."""
    tmp = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
    tmp.close()
    subprocess.run(
        ["ffmpeg", "-y", "-i", input_path,
         "-vn", "-acodec", "libmp3lame", "-ar", "44100", "-ac", "1", "-q:a", "2",
         tmp.name],
        check=True, capture_output=True
    )
    print(f"  ✔ Converted to mono MP3: {tmp.name}")
    return tmp.name


def call_s2s(api_key: str, mp3_path: str, voice_id: str) -> bytes:
    """Send audio to ElevenLabs S2S and return raw MP3 bytes."""
    api_url = f"https://api.elevenlabs.io/v1/speech-to-speech/{voice_id}"
    headers = {
        "xi-api-key": api_key,
        "Accept": "audio/mpeg",
    }
    data = {
        "model_id": MODEL_ID,
        "voice_settings": json.dumps(VOICE_SETTINGS),
    }
    with open(mp3_path, "rb") as f:
        files = {"audio": ("input.mp3", f, "audio/mpeg")}
        print(f"  → Calling ElevenLabs S2S ({MODEL_ID}, voice={voice_id})…")
        resp = requests.post(api_url, headers=headers, data=data, files=files, timeout=120)

    if resp.status_code == 200:
        print(f"  ✔ S2S response received ({len(resp.content)/1024:.1f} KB)")
        return resp.content
    else:
        print(f"  ❌ API error {resp.status_code}: {resp.text}")
        sys.exit(1)


def apply_tiktok_polish(raw_mp3_bytes: bytes, output_path: str) -> None:
    """Write raw MP3 to temp file, apply TikTok filter chain, save as WAV."""
    tmp_in = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
    tmp_in.write(raw_mp3_bytes)
    tmp_in.close()

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

    subprocess.run(
        ["ffmpeg", "-y", "-i", tmp_in.name,
         "-af", TIKTOK_FILTER,
         "-ar", "48000", "-ac", "2",
         output_path],
        check=True, capture_output=True
    )
    os.unlink(tmp_in.name)
    size_kb = os.path.getsize(output_path) / 1024
    print(f"  ✔ TikTok-polished broadcast audio saved → {output_path} ({size_kb:.1f} KB)")


def main():
    parser = argparse.ArgumentParser(description="ElevenLabs Speech-to-Speech + TikTok Polish")
    parser.add_argument("-i", "--input",  required=True, help="Input audio/video file")
    parser.add_argument("-o", "--output", required=True, help="Output WAV path")
    parser.add_argument("-v", "--voice-id", default=DEFAULT_VOICE_ID, help="ElevenLabs Voice ID")
    args = parser.parse_args()

    print("\n🎙️  ElevenLabs Speech-to-Speech + TikTok Audio Polish")
    print("=" * 54)
    print(f"  Voice ID : {args.voice_id}")

    api_key = load_api_key()
    print(f"  ✔ API key loaded")

    print(f"\n[1/3] Converting input to clean mono MP3…")
    mp3_path = to_mp3(args.input)

    print(f"\n[2/3] Speech-to-Speech conversion…")
    raw_mp3 = call_s2s(api_key, mp3_path, args.voice_id)
    os.unlink(mp3_path)

    print(f"\n[3/3] Applying TikTok audio polish…")
    print(f"       bass +3dB · presence +2dB · air +1.5dB · de-esser -2dB · -14 LUFS")
    apply_tiktok_polish(raw_mp3, args.output)

    print(f"\n✅ Done! → {args.output}\n")


if __name__ == "__main__":
    main()
