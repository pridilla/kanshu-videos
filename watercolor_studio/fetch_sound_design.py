import os
import json
import urllib.request
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent
VIDEOS_DIR = STUDIO_DIR.parent
SFX_DIR = STUDIO_DIR / "assets" / "sfx_custom"
SFX_DIR.mkdir(parents=True, exist_ok=True)

for env_path in [VIDEOS_DIR / ".env", VIDEOS_DIR.parent / ".env", Path.home() / ".env"]:
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

API_KEY = os.getenv("ELEVENLABS_API_KEY")
if not API_KEY:
    raise RuntimeError("ELEVENLABS_API_KEY not found")

PROMPTS = [
    (
        "bgm_storybook_part1.mp3",
        "Warm cozy whimsical acoustic storybook instrumental background music, gentle pizzicato strings, soft felt piano and delicate celesta harp melody, charming British children's book atmosphere, calm, clean, studio quality, no drums, no vocals",
        22.0,
        0.5,
    ),
    (
        "bgm_storybook_part2.mp3",
        "Warm magical acoustic chamber instrumental music finale, gentle felt piano, warm cello and harp arpeggio resolving on a cozy major chord, whimsical storybook atmosphere, no drums, no vocals",
        16.0,
        0.5,
    ),
    (
        "sfx_soft_page_tap.mp3",
        "Soft gentle finger tap on a thick vintage paper book page with a delicate warm harp harmonic pluck, subtle foley",
        1.2,
        0.6,
    ),
    (
        "sfx_horse_to_watch.mp3",
        "Playful light horse hooves clip clop on cobblestone quickly transitioning into a delicate antique brass pocket watch ticking",
        2.0,
        0.65,
    ),
    (
        "sfx_shop_coin.mp3",
        "Charming tiny vintage bookshop door bell ding followed by a warm gold coin clink",
        1.5,
        0.65,
    ),
    (
        "sfx_paper_parcel.mp3",
        "Crisp cozy brown paper grocery parcel rustle and soft thump",
        1.4,
        0.65,
    ),
    (
        "sfx_melon_magic.mp3",
        "Two playful wooden marimba pops followed by a gentle magical celesta sparkle chime",
        2.0,
        0.65,
    ),
    (
        "sfx_sight_gliss.mp3",
        "Delicate whimsical harp glissando flourish, curious discovery sound effect",
        1.6,
        0.65,
    ),
]


def generate_sound(filename: str, prompt: str, duration: float, influence: float):
    out_path = SFX_DIR / filename
    if out_path.exists() and out_path.stat().st_size > 1000:
        print(f"Already exists: {out_path.name}")
        return
    url = "https://api.elevenlabs.io/v1/sound-generation"
    payload = {
        "text": prompt,
        "duration_seconds": duration,
        "prompt_influence": influence,
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "xi-api-key": API_KEY,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    print(f"Generating {filename} ({duration}s)...")
    with urllib.request.urlopen(req, timeout=90) as resp:
        audio_bytes = resp.read()
    out_path.write_bytes(audio_bytes)
    print(f"  -> saved {out_path.name} ({len(audio_bytes)} bytes)")


if __name__ == "__main__":
    for fname, prompt, dur, inf in PROMPTS:
        generate_sound(fname, prompt, dur, inf)
