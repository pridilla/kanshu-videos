import os
import json
import base64
import array
import wave
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
for env_path in [ROOT / ".env", Path.home() / ".env"]:
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

API_KEY = os.getenv("ELEVENLABS_API_KEY")
if not API_KEY:
    raise RuntimeError("ELEVENLABS_API_KEY not found in .env or ~/.env")

OUT_DIR = ROOT / "engine" / "public" / "book_walkthrough"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICE_ID = "tnSpp4vdxKPjI9w0GnoV"  # Warm, engaging storyteller voice

SCRIPT_TEXT = (
    "Read Harry Potter in Chinese word for word, and this line says: "
    "'That numb melon got on a horse and hid East and West!' "
    "Watch how we read it in Kanshu. "
    "Tap 麻瓜, literally numb melon, and it's actually J.K. Rowling's word for a Muggle! "
    "Tap 马上, on a horse means immediately! "
    "Tap 东西, East-West means things! "
    "Then tap the full sentence, and Kanshu's offline AI breaks down the whole line: "
    "'The Muggle was startled, and immediately hid the things away.' "
    "Read real Chinese books on Kanshu."
)


def generate_raw_audio():
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps"
    payload = {
        "text": SCRIPT_TEXT,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": 0.45,
            "similarity_boost": 0.80,
            "style": 0.35,
            "use_speaker_boost": True,
        },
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
    print("Requesting ElevenLabs eleven_v3 with-timestamps...")
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    audio_bytes = base64.b64decode(data["audio_base64"])
    raw_mp3 = OUT_DIR / "hp_narration_raw.mp3"
    raw_mp3.write_bytes(audio_bytes)

    alignment = data.get("normalized_alignment") or data.get("alignment")
    raw_json = OUT_DIR / "hp_narration_raw_alignment.json"
    raw_json.write_text(json.dumps(alignment, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Saved raw audio to {raw_mp3} and alignment to {raw_json}")
    return raw_mp3, alignment


def build_words_from_chars(alignment):
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]

    words = []
    cur_word = ""
    cur_start = None
    cur_end = None

    for ch, st, en in zip(chars, starts, ends):
        if ch.strip() == "":
            if cur_word:
                words.append({"word": cur_word, "start": round(cur_start, 4), "end": round(cur_end, 4)})
                cur_word = ""
                cur_start = None
                cur_end = None
        else:
            if cur_start is None:
                cur_start = st
            cur_word += ch
            cur_end = en

    if cur_word:
        words.append({"word": cur_word, "start": round(cur_start, 4), "end": round(cur_end, 4)})

    return words


def compress_pauses_and_speedup(raw_mp3: Path, words: list, max_pause=0.12, speed=1.28):
    raw_wav = OUT_DIR / "hp_raw.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3), "-ar", "44100", "-ac", "1", str(raw_wav)],
        check=True,
    )

    with wave.open(str(raw_wav), "rb") as wf:
        sr = wf.getframerate()
        n_frames = wf.getnframes()
        samples = array.array("h")
        samples.frombytes(wf.readframes(n_frames))

    out_samples = array.array("h")
    cursor_sec = 0.0
    time_shift = 0.0
    adjusted_words = []

    first_start = words[0]["start"]
    if first_start > 0.03:
        lead_cut = first_start - 0.02
        cursor_sec = lead_cut
        time_shift += lead_cut

    for i, w in enumerate(words):
        w_start = w["start"]
        w_end = w["end"]

        if i > 0:
            prev_end = words[i - 1]["end"]
            gap = w_start - prev_end
            if gap > max_pause:
                keep_end = prev_end + max_pause * 0.5
                s0 = max(0, int(round(cursor_sec * sr)))
                s1 = min(len(samples), int(round(keep_end * sr)))
                if s1 > s0:
                    out_samples.extend(samples[s0:s1])
                cut_amount = gap - max_pause
                time_shift += cut_amount
                cursor_sec = w_start - max_pause * 0.5

        adj_start = max(0.0, (w_start - time_shift) / speed)
        adj_end = max(adj_start + 0.02, (w_end - time_shift) / speed)
        adjusted_words.append({
            "word": w["word"],
            "start": round(adj_start, 3),
            "end": round(adj_end, 3),
        })

    final_sec = min(len(samples) / sr, words[-1]["end"] + 0.18)
    s0 = max(0, int(round(cursor_sec * sr)))
    s1 = min(len(samples), int(round(final_sec * sr)))
    if s1 > s0:
        out_samples.extend(samples[s0:s1])

    compact_wav = OUT_DIR / "hp_compact.wav"
    with wave.open(str(compact_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(out_samples.tobytes())

    master_mp3 = OUT_DIR / "hp_narration_master.mp3"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(compact_wav),
            "-filter:a", f"atempo={speed}, loudnorm=I=-15:TP=-1.5:LRA=9",
            "-b:a", "192k",
            str(master_mp3),
        ],
        check=True,
    )

    probe = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(master_mp3),
        ]
    ).decode().strip()
    dur_sec = float(probe)
    dur_frames = int(round(dur_sec * 60)) + 15

    master_align = {
        "durationSeconds": round(dur_sec, 3),
        "durationFrames60": dur_frames,
        "speedFactor": speed,
        "words": adjusted_words,
    }
    align_path = OUT_DIR / "hp_narration_alignment.json"
    align_path.write_text(json.dumps(master_align, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Master audio duration: {dur_sec:.2f}s ({dur_frames} frames @ 60fps)")
    for idx, aw in enumerate(adjusted_words):
        print(f"  [{idx:02d}] {aw['start']:6.2f}s - {aw['end']:6.2f}s (f{int(aw['start']*60):4d}) : {aw['word']}")


if __name__ == "__main__":
    raw_mp3, alignment = generate_raw_audio()
    words = build_words_from_chars(alignment)
    compress_pauses_and_speedup(raw_mp3, words)
