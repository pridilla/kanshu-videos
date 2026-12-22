import os
import json
import base64
import array
import wave
import subprocess
import urllib.request
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent
VIDEOS_DIR = STUDIO_DIR.parent
ASSETS_DIR = STUDIO_DIR / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

VOICE_ID = "tnSpp4vdxKPjI9w0GnoV"  # Warm, relatable female book-lover storyteller

SENTENCES = [
    ("s1", 0.08, 3.42, "Reading your first novel in Chinese... until one sentence stops you cold."),
    ("s2", 3.60, 7.48, "Word for word, it says a hemp melon on a horse is buying East and West!"),
    ("s3", 7.95, 11.62, "In Kanshu, just tap 麻瓜 on the page—it's actually a Muggle!"),
    ("s4", 11.90, 15.42, "Tap 马上 for immediately, and 东西 for everyday things!"),
    ("s5", 15.70, 19.12, "Then see the full sentence context without ever leaving your book."),
    ("s6", 19.65, 23.45, "Read real Chinese books, one tap at a time, on Kanshu."),
]

FULL_TEXT = " ".join(s[3] for s in SENTENCES)


def fetch_single_pass():
    raw_mp3 = ASSETS_DIR / "vo_raw.mp3"
    raw_json = ASSETS_DIR / "vo_raw_align.json"
    if raw_mp3.exists() and raw_json.exists():
        print("Using cached single-pass ElevenLabs voiceover...")
        return raw_mp3, json.loads(raw_json.read_text(encoding="utf-8"))

    for env_path in [VIDEOS_DIR / ".env", VIDEOS_DIR.parent / ".env", Path.home() / ".env"]:
        if env_path.exists():
            for line in env_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

    api_key = os.getenv("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError("ELEVENLABS_API_KEY not found")

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps"
    payload = {
        "text": FULL_TEXT,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": 0.48,
            "similarity_boost": 0.82,
            "style": 0.32,
            "use_speaker_boost": True,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    print("Requesting single-pass voiceover from ElevenLabs eleven_v3...")
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    raw_mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    alignment = data.get("normalized_alignment") or data.get("alignment")
    raw_json.write_text(json.dumps(alignment, indent=2, ensure_ascii=False), encoding="utf-8")
    return raw_mp3, alignment


def slice_and_align_sentences(raw_mp3: Path, alignment: dict):
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]

    full_wav = ASSETS_DIR / "vo_full_raw.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3), "-ar", "44100", "-ac", "1", str(full_wav)],
        check=True,
    )
    with wave.open(str(full_wav), "rb") as wf:
        sr = wf.getframerate()
        samples = array.array("h")
        samples.frombytes(wf.readframes(wf.getnframes()))

    # Also compute low-energy silence mask on 10ms windows
    win = int(sr * 0.01)
    n_wins = len(samples) // win
    silent_win = [
        (max(abs(x) for x in samples[w * win : (w + 1) * win]) if samples[w * win : (w + 1) * win] else 0) < 550
        for w in range(n_wins)
    ]

    cursor = 0
    seg_files = []
    for key, target_start, target_end, text in SENTENCES:
        idx0 = FULL_TEXT.find(text, cursor)
        idx1 = idx0 + len(text) - 1
        cursor = idx1 + 1

        # Collect character spans inside this sentence, clamping any single punctuation/pause char > 0.14s
        t0 = max(0.0, starts[idx0] - 0.02)
        t1 = ends[idx1] + 0.06
        w0 = max(0, int(t0 / 0.01))
        w1 = min(n_wins, int(t1 / 0.01))

        # Trim leading/trailing silence windows
        while w0 < w1 and silent_win[w0]:
            w0 += 1
        w0 = max(0, w0 - 2)
        while w1 > w0 and silent_win[w1 - 1]:
            w1 -= 1
        w1 = min(n_wins, w1 + 4)

        # Compact internal silence runs > 70ms down to 60ms
        out_samples = array.array("h")
        keep_wins = 6
        i = w0
        while i < w1:
            if silent_win[i]:
                j = i
                while j < w1 and silent_win[j]:
                    j += 1
                if j - i > keep_wins:
                    half = keep_wins // 2
                    out_samples.extend(samples[i * win : (i + half) * win])
                    out_samples.extend(samples[(j - (keep_wins - half)) * win : j * win])
                else:
                    out_samples.extend(samples[i * win : j * win])
                i = j
            else:
                out_samples.extend(samples[i * win : (i + 1) * win])
                i += 1

        compact_slice_wav = ASSETS_DIR / f"vo_{key}_compact.wav"
        with wave.open(str(compact_slice_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(out_samples.tobytes())

        compact_dur = len(out_samples) / sr
        if key == "s2":
            target_start = 3.72
        max_slot = (target_end - target_start) - 0.08
        tempo = max(1.18, min(1.65, compact_dur / max_slot))
        seg_wav = ASSETS_DIR / f"vo_{key}.wav"
        out_dur_est = compact_dur / tempo
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(compact_slice_wav),
                "-filter:a", f"atempo={tempo:.3f},afade=t=in:st=0:d=0.02,afade=t=out:st={max(0.05, out_dur_est - 0.04):.3f}:d=0.04",
                "-ar", "44100", "-ac", "2",
                str(seg_wav),
            ],
            check=True,
        )
        probe = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(seg_wav)]
        ).decode().strip()
        actual_dur = float(probe)
        end_sec = target_start + actual_dur
        print(f"  [{key}] {target_start:5.2f}s .. {end_sec:5.2f}s (slot max {target_end:5.2f}s) | compact={compact_dur:.2f}s | tempo={tempo:.2f}x -> {actual_dur:.2f}s")
        seg_files.append((target_start, seg_wav))

    return seg_files


def mix_master_soundtrack(seg_files):
    pub = VIDEOS_DIR / "engine" / "public"
    bgm = pub / "chinese_lofi_bgm.mp3"
    sfx_pop = pub / "sfx" / "sfx_ui_pop.mp3"
    sfx_tap = pub / "sfx" / "sfx_tap_wood.mp3"
    sfx_brush = pub / "sfx" / "sfx_brush.mp3"
    sfx_whoosh = pub / "sfx" / "sfx_whoosh_soft.mp3"
    sfx_shimmer = pub / "sfx" / "sfx_shimmer.mp3"
    sfx_chime = pub / "sfx_chime.mp3"

    inputs = ["-i", str(bgm)]
    filter_parts = [
        "[0:a]atrim=0:24.0,asetpts=PTS-STARTPTS,volume=0.14,afade=t=in:st=0:d=0.8,afade=t=out:st=22.4:d=1.6[bgm]"
    ]
    mix_labels = ["[bgm]"]
    idx = 1

    for start_sec, wav_path in seg_files:
        inputs += ["-i", str(wav_path)]
        delay_ms = int(round(start_sec * 1000))
        lbl = f"vo{idx}"
        filter_parts.append(f"[{idx}:a]volume=1.55,adelay={delay_ms}|{delay_ms}[{lbl}]")
        mix_labels.append(f"[{lbl}]")
        idx += 1

    sfx_events = [
        (1.55, sfx_pop, 0.35),       # Shot 1: Lin '?' take
        (3.85, sfx_pop, 0.32),       # Shot 2: Daydream horse pops
        (4.42, sfx_pop, 0.32),       # Shot 2: Daydream East-West sign pops
        (5.05, sfx_pop, 0.36),       # Shot 2: Daydream bowler-hat melon pops
        (7.52, sfx_brush, 0.48),     # Transition 2->3: Watercolor brush wipe
        (7.60, sfx_whoosh, 0.35),
        (8.25, sfx_tap, 0.55),       # Shot 3: Tap 麻瓜
        (8.35, sfx_pop, 0.35),       # Vellum slip unfurls
        (8.95, sfx_shimmer, 0.45),   # Melon transforms into Mr. Dursley
        (12.05, sfx_tap, 0.55),      # Shot 4: Tap 马上
        (12.15, sfx_chime, 0.32),
        (13.75, sfx_tap, 0.55),      # Shot 4: Tap 东西
        (13.85, sfx_chime, 0.32),
        (15.85, sfx_shimmer, 0.42),  # Shot 5: Full sentence context wash
        (19.20, sfx_brush, 0.48),    # Transition 5->6: Watercolor brush wipe
        (19.28, sfx_whoosh, 0.35),
        (20.30, sfx_chime, 0.35),    # Shot 6: Heart emote & Kanshu brand lockup
    ]

    for t_sec, sfx_path, vol in sfx_events:
        if sfx_path.exists():
            inputs += ["-i", str(sfx_path)]
            delay_ms = int(round(t_sec * 1000))
            lbl = f"sfx{idx}"
            filter_parts.append(f"[{idx}:a]volume={vol},adelay={delay_ms}|{delay_ms}[{lbl}]")
            mix_labels.append(f"[{lbl}]")
            idx += 1

    n_mix = len(mix_labels)
    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n_mix}:duration=first:dropout_transition=0:normalize=0,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:24.0[outa]"
    )

    out_mp3 = ASSETS_DIR / "soundtrack.mp3"
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[outa]",
        "-ar", "44100", "-ac", "2", "-b:a", "192k",
        str(out_mp3),
    ]
    subprocess.run(cmd, check=True)
    print(f"Master soundtrack written to {out_mp3}")


if __name__ == "__main__":
    raw_mp3, alignment = fetch_single_pass()
    seg_files = slice_and_align_sentences(raw_mp3, alignment)
    mix_master_soundtrack(seg_files)
