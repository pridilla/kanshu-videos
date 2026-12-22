import os
import math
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
SFX_CUSTOM = ASSETS_DIR / "sfx_custom"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
SFX_CUSTOM.mkdir(parents=True, exist_ok=True)

VOICE_ID = "tnSpp4vdxKPjI9w0GnoV"

STEPS = [
    ("hook", "Harry Potter in Chinese, word by word."),
    ("w1", "猫头鹰 — the owl."),
    ("w2", "半夜 — at midnight."),
    ("w3", "飞过 — flies past."),
    ("w4", "窗口 — the window."),
    ("w5", "给哈利 — to Harry."),
    ("w6", "送来 — delivers."),
    ("w7", "一封 — a sealed."),
    ("w8", "魔法 — magic."),
    ("w9", "信 — letter."),
    ("full", "猫头鹰半夜飞过窗口，给哈利送来一封魔法信。"),
]

FULL_TEXT = "\n".join(s[1] for s in STEPS)


def fetch_single_pass():
    raw_mp3 = ASSETS_DIR / "vo_owl_raw.mp3"
    raw_json = ASSETS_DIR / "vo_owl_align.json"
    if raw_mp3.exists() and raw_json.exists() and raw_mp3.stat().st_size > 1000:
        print("Using cached vo_owl_raw.mp3...")
        return raw_mp3, json.loads(raw_json.read_text(encoding="utf-8"))

    for env_path in [VIDEOS_DIR / ".env", VIDEOS_DIR.parent / ".env"]:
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
            "stability": 0.50,
            "similarity_boost": 0.82,
            "style": 0.28,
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
    print("Requesting single-pass Owl voiceover from ElevenLabs eleven_v3...")
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    raw_mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    alignment = data.get("normalized_alignment") or data.get("alignment")
    raw_json.write_text(json.dumps(alignment, indent=2, ensure_ascii=False), encoding="utf-8")
    return raw_mp3, alignment


def synthesize_owl_story_sfx():
    """Creates clean acoustic foley stems for the Owl & Magic Letter story."""
    sr = 44100

    # 1. Soft Wooden Ocarina Owl Hoot + Marimba Pop (w1: 猫头鹰)
    owl_wav = SFX_CUSTOM / "sfx_owl_hoot_clean.wav"
    n1 = int(sr * 1.4)
    buf1 = array.array("h", [0] * n1)
    pops = [(0.04, 523.25, 0.24, 16.0), (0.18, 659.25, 0.24, 16.0)]
    for t0, freq, amp, dec in pops:
        i0 = int(t0 * sr)
        for j in range(int(0.35 * sr)):
            if i0 + j >= n1:
                break
            tj = j / sr
            env = math.exp(-tj * dec) * (1 - math.exp(-tj * 120.0))
            v = (math.sin(2 * math.pi * freq * tj) + 0.25 * math.sin(2 * math.pi * freq * 4 * tj) * math.exp(-tj * 35)) * amp * env
            buf1[i0 + j] = max(-32700, min(32700, buf1[i0 + j] + int(v * 32767)))

    hoots = [(0.42, 0.22, 587.33, 554.37, 0.22), (0.70, 0.42, 587.33, 493.88, 0.25)]
    for t0, dur, f0, f1, amp in hoots:
        i0 = int(t0 * sr)
        for j in range(int(dur * sr)):
            if i0 + j >= n1:
                break
            tj = j / sr
            u = tj / dur
            freq = f0 + (f1 - f0) * (u * u)
            env = math.sin(u * math.pi) ** 1.4
            v = (math.sin(2 * math.pi * freq * tj) * 0.85 + math.sin(2 * math.pi * freq * 2 * tj) * 0.15) * amp * env
            buf1[i0 + j] = max(-32700, min(32700, buf1[i0 + j] + int(v * 32767)))
    with wave.open(str(owl_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf1.tobytes())

    # 2. Midnight Clock Bell Chime + Starry Celesta (w2: 半夜)
    mid_wav = SFX_CUSTOM / "sfx_midnight_clean.wav"
    n2 = int(sr * 1.5)
    buf2 = array.array("h", [0] * n2)
    chimes = [
        (0.05, 523.25, 0.22, 3.2),
        (0.05, 1046.50, 0.14, 4.5),
        (0.38, 1318.51, 0.14, 6.0),
        (0.54, 1567.98, 0.14, 6.0),
        (0.70, 2093.00, 0.12, 5.5),
    ]
    for t0, freq, amp, dec in chimes:
        i0 = int(t0 * sr)
        for j in range(int(1.1 * sr)):
            if i0 + j >= n2:
                break
            tj = j / sr
            env = math.exp(-tj * dec) * (1 - math.exp(-tj * 90.0))
            v = (math.sin(2 * math.pi * freq * tj) + 0.2 * math.sin(2 * math.pi * freq * 2.76 * tj) * math.exp(-tj * 12)) * amp * env
            buf2[i0 + j] = max(-32700, min(32700, buf2[i0 + j] + int(v * 32767)))
    with wave.open(str(mid_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf2.tobytes())

    # 3. Wooden Window Shutter Latch Open (w4: 窗口)
    win_wav = SFX_CUSTOM / "sfx_window_clean.wav"
    n4 = int(sr * 1.1)
    buf4 = array.array("h", [0] * n4)
    for t0, freq, amp in [(0.05, 340.0, 0.26), (0.14, 480.0, 0.22), (0.32, 784.0, 0.16)]:
        i0 = int(t0 * sr)
        for j in range(int(0.35 * sr)):
            if i0 + j >= n4:
                break
            tj = j / sr
            env = math.exp(-tj * 18.0) * (1 - math.exp(-tj * 140.0))
            v = math.sin(2 * math.pi * freq * tj) * amp * env
            buf4[i0 + j] = max(-32700, min(32700, buf4[i0 + j] + int(v * 32767)))
    with wave.open(str(win_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf4.tobytes())

    # 4. Wax Seal Stamp Thud + Crisp Seal Chime (w7: 一封)
    seal_wav = SFX_CUSTOM / "sfx_wax_seal_clean.wav"
    n7 = int(sr * 1.2)
    buf7 = array.array("h", [0] * n7)
    for t0, freq, amp, dec in [(0.12, 165.0, 0.34, 22.0), (0.14, 330.0, 0.22, 28.0), (0.30, 880.0, 0.16, 7.0), (0.42, 1318.5, 0.14, 7.0)]:
        i0 = int(t0 * sr)
        for j in range(int(0.6 * sr)):
            if i0 + j >= n7:
                break
            tj = j / sr
            env = math.exp(-tj * dec) * (1 - math.exp(-tj * 150.0))
            v = math.sin(2 * math.pi * freq * tj) * amp * env
            buf7[i0 + j] = max(-32700, min(32700, buf7[i0 + j] + int(v * 32767)))
    with wave.open(str(seal_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf7.tobytes())

    # 5. Magical Celesta & Harp Wand Sparkle Cascade (w8: 魔法)
    magic_wav = SFX_CUSTOM / "sfx_wand_magic_clean.wav"
    n8 = int(sr * 1.6)
    buf8 = array.array("h", [0] * n8)
    arp = [587.33, 739.99, 880.00, 1174.66, 1479.98, 1760.00, 2349.32]
    for k, freq in enumerate(arp):
        t0 = 0.04 + k * 0.085
        i0 = int(t0 * sr)
        for j in range(int(0.75 * sr)):
            if i0 + j >= n8:
                break
            tj = j / sr
            env = math.exp(-tj * 5.2) * (1 - math.exp(-tj * 110.0))
            v = (math.sin(2 * math.pi * freq * tj) * 0.16 + math.sin(2 * math.pi * freq * 2.0 * tj) * 0.06) * env
            buf8[i0 + j] = max(-32700, min(32700, buf8[i0 + j] + int(v * 32767)))
    with wave.open(str(magic_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf8.tobytes())

    return owl_wav, mid_wav, win_wav, seal_wav, magic_wav


def build_clean_timeline(raw_mp3: Path, alignment: dict):
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]

    full_wav = ASSETS_DIR / "vo_owl_full.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3), "-ar", "44100", "-ac", "1", str(full_wav)],
        check=True,
    )
    with wave.open(str(full_wav), "rb") as wf:
        sr = wf.getframerate()
        samples = array.array("h")
        samples.frombytes(wf.readframes(wf.getnframes()))

    win = int(sr * 0.01)
    n_wins = len(samples) // win
    silent_win = [
        (max(abs(x) for x in samples[w * win : (w + 1) * win]) if samples[w * win : (w + 1) * win] else 0) < 165
        for w in range(n_wins)
    ]

    cursor = 0
    step_clips = []
    cur_time = 0.06  # Immediate start at 0.06s!

    for step_i, (key, text) in enumerate(STEPS):
        idx0 = FULL_TEXT.find(text, cursor)
        idx1 = idx0 + len(text) - 1
        cursor = idx1 + 1

        if key == "hook":
            comma_idx = FULL_TEXT.find(",", idx0)
            t0 = 0.0
            t1 = ends[comma_idx] + 0.06
            w0 = 0
            w1 = min(n_wins, int(t1 / 0.01))
            out_samples = samples[w0 * win : w1 * win]
        else:
            last_spoken_idx = idx1 - 1 if text[-1] in ".。" else idx1
            # starts[idx0 - 2] is the exact end of the previous English word (start of the '.' pause).
            # Starting 0.35s after starts[idx0 - 2] places us cleanly in the dead silence between lines!
            silence_mid = (starts[idx0 - 2] + 0.35) if idx0 >= 2 else 0.0
            t0 = max(silence_mid, starts[idx0] - 0.65)
            t1 = ends[last_spoken_idx] + 0.12

            w0 = max(0, int(t0 / 0.01))
            w1 = min(n_wins, int(t1 / 0.01))
            # Advance from dead inter-line silence to the first consonant vibration (>= 60), then keep 80ms pre-roll
            while w0 < w1 and (max(abs(x) for x in samples[w0 * win : (w0 + 1) * win]) if samples[w0 * win : (w0 + 1) * win] else 0) < 60:
                w0 += 1
            w0 = max(int(silence_mid / 0.01), w0 - 8)

            out_samples = array.array("h")
            keep_wins = 12
            i = w0
            front_guard = w0 + 32  # Never compress the first 320ms of the word!
            while i < w1:
                if i >= front_guard and silent_win[i]:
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

        clip_wav = ASSETS_DIR / f"owl_{key}.wav"
        with wave.open(str(clip_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(out_samples.tobytes())

        tempo = 1.15 if key == "hook" else 1.02
        clip_final = ASSETS_DIR / f"owl_{key}_final.wav"
        raw_dur = len(out_samples) / sr
        est_dur = raw_dur / tempo
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(clip_wav),
                "-filter:a", f"atempo={tempo:.2f},afade=t=in:st=0:d=0.012,afade=t=out:st={max(0.05, est_dur - 0.05):.3f}:d=0.05",
                "-ar", "44100", "-ac", "2",
                str(clip_final),
            ],
            check=True,
        )
        probe = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(clip_final)]
        ).decode().strip()
        dur = float(probe)

        start_sec = round(cur_time, 2)
        end_sec = round(start_sec + dur, 2)
        tap_sec = round(max(0.0, start_sec - 0.08), 2)

        word_windows = []
        if key == "full":
            full_words = [
                ("w1", "猫头鹰"),
                ("w2", "半夜"),
                ("w3", "飞过"),
                ("w4", "窗口"),
                ("w5", "给哈利"),
                ("w6", "送来"),
                ("w7", "一封"),
                ("w8", "魔法"),
                ("w9", "信"),
            ]
            actual_audio_start = w0 * 0.01
            for w_key, w_zh in full_words:
                sub_pos = text.find(w_zh)
                c0 = idx0 + sub_pos
                c1 = c0 + len(w_zh) - 1
                rel0 = max(0.0, (starts[c0] - actual_audio_start) / tempo)
                rel1 = max(rel0 + 0.18, (ends[c1] - actual_audio_start) / tempo)
                word_windows.append({
                    "key": w_key,
                    "zh": w_zh,
                    "t0": round(start_sec + rel0, 2),
                    "t1": round(start_sec + rel1, 2),
                })

        step_clips.append({
            "key": key,
            "text": "Harry Potter in Chinese." if key == "hook" else text,
            "tap": tap_sec,
            "start": start_sec,
            "end": end_sec,
            "dur": round(dur, 2),
            "wav": str(clip_final),
            "wordWindows": word_windows,
        })

        gap = 0.12 if key == "hook" else (0.28 if key == "w9" else 0.18)
        cur_time = end_sec + gap

    total_dur = math.ceil((step_clips[-1]["end"] + 0.55) * 2) / 2.0
    timings_path = ASSETS_DIR / "owl_step_timings.json"
    timings_path.write_text(json.dumps({"total_dur": total_dur, "steps": step_clips}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Saved {timings_path.name} (total_dur = {total_dur}s)")
    for sc in step_clips:
        print(f"  {sc['key']:4s}: tap={sc['tap']:5.2f}s  start={sc['start']:5.2f}s  end={sc['end']:5.2f}s  ({sc['text']})")
    return step_clips, total_dur


def build_seamless_storybook_bgm(total_dur: float) -> Path:
    p1 = SFX_CUSTOM / "bgm_storybook_part1.mp3"
    p2 = SFX_CUSTOM / "bgm_storybook_part2.mp3"
    out_bgm = ASSETS_DIR / "bgm_owl_storybook.wav"

    filter_complex = (
        "[0:a]atrim=0:13.2,asetpts=PTS-STARTPTS,volume=1.18,afade=t=in:st=0:d=0.4,afade=t=out:st=11.2:d=2.0[a0];"
        "[1:a]atrim=0:11.2,asetpts=PTS-STARTPTS,volume=1.55,afade=t=in:st=0:d=1.8,afade=t=out:st=9.2:d=2.0,adelay=11200|11200[a1];"
        "[0:a]atrim=0:11.5,asetpts=PTS-STARTPTS,volume=1.25,afade=t=in:st=0:d=1.8,afade=t=out:st=9.5:d=1.8,adelay=20200|20200[a2];"
        f"[a0][a1][a2]amix=inputs=3:duration=longest:dropout_transition=0:normalize=0,atrim=0:{total_dur:.2f}[bgm]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(p1),
            "-i", str(p2),
            "-filter_complex", filter_complex,
            "-map", "[bgm]",
            "-ar", "44100", "-ac", "2",
            str(out_bgm),
        ],
        check=True,
    )
    return out_bgm


def mix_soundtrack(step_clips, total_dur):
    bgm_wav = build_seamless_storybook_bgm(total_dur)
    owl_wav, mid_wav, win_wav, seal_wav, magic_wav = synthesize_owl_story_sfx()

    sfx_page_tap = SFX_CUSTOM / "sfx_soft_page_tap.mp3"
    sfx_paper_parcel = SFX_CUSTOM / "sfx_paper_parcel.mp3"
    sfx_sight_gliss = SFX_CUSTOM / "sfx_sight_gliss.mp3"
    sfx_shop_coin = SFX_CUSTOM / "sfx_shop_coin.mp3"

    inputs = ["-i", str(bgm_wav)]
    filter_parts = ["[0:a]volume=0.48[bgm]"]
    mix_labels = ["[bgm]"]
    idx = 1

    tap_pitches = {
        "w1": 0.98,
        "w2": 1.05,
        "w3": 0.94,
        "w4": 1.06,
        "w5": 1.00,
        "w6": 1.08,
        "w7": 0.95,
        "w8": 1.12,
        "w9": 1.16,
    }

    by_key = {sc["key"]: sc for sc in step_clips}

    for sc in step_clips:
        inputs += ["-i", sc["wav"]]
        delay_ms = int(round(sc["start"] * 1000))
        lbl = f"vo{idx}"
        filter_parts.append(f"[{idx}:a]volume=1.65,adelay={delay_ms}|{delay_ms}[{lbl}]")
        mix_labels.append(f"[{lbl}]")
        idx += 1

        if sc["key"].startswith("w") and sfx_page_tap.exists():
            inputs += ["-i", str(sfx_page_tap)]
            d_ms = int(round(sc["tap"] * 1000))
            rate = int(44100 * tap_pitches.get(sc["key"], 1.0))
            slbl = f"tap{idx}"
            filter_parts.append(
                f"[{idx}:a]asetrate={rate},aresample=44100,volume=0.25,adelay={d_ms}|{d_ms}[{slbl}]"
            )
            mix_labels.append(f"[{slbl}]")
            idx += 1

    story_foley = [
        # w1 (猫头鹰): Marimba pop + soft wooden ocarina owl hoot
        (by_key["w1"]["start"] + 0.05, owl_wav, 0.34, "afade=t=out:st=1.0:d=0.3"),
        # w2 (半夜): Midnight bell chime + celesta starlight
        (by_key["w2"]["start"] + 0.05, mid_wav, 0.32, "afade=t=out:st=1.1:d=0.3"),
        # w3 (飞过): Soft paper-wing flutter
        (by_key["w3"]["start"] + 0.06, sfx_paper_parcel, 0.20, "asetrate=52000,aresample=44100,afade=t=out:st=0.8:d=0.3"),
        # w4 (窗口): Wooden casement window latch opening
        (by_key["w4"]["start"] + 0.05, win_wav, 0.32, "afade=t=out:st=0.8:d=0.25"),
        # w5 (给哈利): Warm harp discovery glissando when Harry appears
        (by_key["w5"]["start"] + 0.05, sfx_sight_gliss, 0.18, "afade=t=out:st=1.0:d=0.3"),
        # w6 (送来): Delivery chime
        (by_key["w6"]["start"] + 0.05, sfx_shop_coin, 0.15, "afade=t=out:st=0.9:d=0.3"),
        # w7 (一封): Crimson wax-seal stamp thud + chime
        (by_key["w7"]["start"] + 0.04, seal_wav, 0.34, "afade=t=out:st=0.9:d=0.25"),
        # w8 (魔法): Magical celesta & harp wand sparkle arpeggio
        (by_key["w8"]["start"] + 0.04, magic_wav, 0.36, "afade=t=out:st=1.2:d=0.3"),
        # w9 (信): Crisp parchment envelope unfolding + harp flourish
        (by_key["w9"]["start"] + 0.04, sfx_paper_parcel, 0.24, "afade=t=out:st=0.9:d=0.3"),
        # Full sentence read-through: Warm harp glissando
        (by_key["full"]["tap"], sfx_sight_gliss, 0.26, "asetrate=36750,aresample=44100,afade=t=out:st=1.3:d=0.4"),
    ]

    for t_sec, sfx_file, vol, extra_flt in story_foley:
        if sfx_file.exists():
            inputs += ["-i", str(sfx_file)]
            d_ms = int(round(t_sec * 1000))
            slbl = f"foley{idx}"
            filter_parts.append(
                f"[{idx}:a]{extra_flt},volume={vol},adelay={d_ms}|{d_ms}[{slbl}]"
            )
            mix_labels.append(f"[{slbl}]")
            idx += 1

    n_mix = len(mix_labels)
    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n_mix}:duration=first:dropout_transition=0:normalize=0,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9,atrim=0:{total_dur:.2f}[outa]"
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
    print(f"Wrote {out_mp3} ({total_dur}s)")


if __name__ == "__main__":
    raw_mp3, alignment = fetch_single_pass()
    step_clips, total_dur = build_clean_timeline(raw_mp3, alignment)
    mix_soundtrack(step_clips, total_dur)
