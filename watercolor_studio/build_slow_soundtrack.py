import os
import math
import struct
import json
import array
import wave
import subprocess
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent
VIDEOS_DIR = STUDIO_DIR.parent
ASSETS_DIR = STUDIO_DIR / "assets"
SFX_CUSTOM = ASSETS_DIR / "sfx_custom"

STEPS = [
    ("hook", "Read one sentence of Harry Potter in Chinese with me, word by word."),
    ("w1", "佩妮姨妈 — Aunt Petunia."),
    ("w2", "常说 — always says."),
    ("w3", "德思礼先生 — Mr. Dursley."),
    ("w4", "马上 — right away."),
    ("w5", "要去买 — going to buy."),
    ("w6", "东西 — things."),
    ("w7", "不能让 — mustn't let."),
    ("w8", "那些麻瓜 — those Muggles."),
    ("w9", "看见 — see."),
    ("full", "佩妮姨妈常说，德思礼先生马上要去买东西，不能让那些麻瓜看见。"),
]

FULL_TEXT = "\n".join(s[1] for s in STEPS)


def fetch_single_pass():
    raw_mp3 = ASSETS_DIR / "vo_slow_raw.mp3"
    raw_json = ASSETS_DIR / "vo_slow_align.json"
    if raw_mp3.exists() and raw_json.exists():
        return raw_mp3, json.loads(raw_json.read_text(encoding="utf-8"))
    raise RuntimeError("vo_slow_raw.mp3 not found")


def synthesize_clean_story_sfx():
    """Creates warm, studio-clean acoustic pocket-watch ticks (w4) and marimba-celesta melon bounce (w8)."""
    sr = 44100

    # 1. Antique Brass Pocket-Watch Tick-Tock + Soft Chime (1.3s) for w4 (马上)
    watch_wav = SFX_CUSTOM / "sfx_watch_clean.wav"
    n_watch = int(sr * 1.35)
    buf = array.array("h", [0] * n_watch)
    # 6 crisp mechanical escapement ticks at 0.16s intervals + warm brass bell overtone
    for k, t_tick in enumerate([0.08, 0.24, 0.40, 0.56, 0.72, 0.88]):
        i0 = int(t_tick * sr)
        f_tick = 2400.0 if k % 2 == 0 else 1950.0
        for j in range(int(0.035 * sr)):
            if i0 + j >= n_watch:
                break
            tj = j / sr
            env = math.exp(-tj * 140.0)
            v = (
                math.sin(2 * math.pi * f_tick * tj) * 0.45
                + math.sin(2 * math.pi * (f_tick * 1.62) * tj) * 0.28
            ) * env
            buf[i0 + j] = max(-32700, min(32700, buf[i0 + j] + int(v * 32767)))
    # Subtle warm celesta bell at 0.38s when the watch appears
    i_bell = int(0.38 * sr)
    for j in range(int(0.85 * sr)):
        if i_bell + j >= n_watch:
            break
        tj = j / sr
        env = math.exp(-tj * 5.5) * (1 - math.exp(-tj * 80.0))
        v = (
            math.sin(2 * math.pi * 1174.66 * tj) * 0.22  # D6
            + math.sin(2 * math.pi * 1760.00 * tj) * 0.14  # A6
        ) * env
        buf[i_bell + j] = max(-32700, min(32700, buf[i_bell + j] + int(v * 32767)))
    with wave.open(str(watch_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf.tobytes())

    # 2. Warm Wooden Marimba Bounce + Celesta Sparkle (1.6s) for w8 (那些麻瓜)
    melon_wav = SFX_CUSTOM / "sfx_melon_clean.wav"
    n_melon = int(sr * 1.6)
    buf2 = array.array("h", [0] * n_melon)
    # Two warm wooden marimba bounces (G4 -> D5) when the two melons pop up, then celesta sparkle when they morph!
    notes = [
        (0.04, 392.00, 0.28, 14.0),   # G4 marimba bounce 1
        (0.22, 587.33, 0.28, 14.0),   # D5 marimba bounce 2
        (0.75, 1046.50, 0.16, 6.5),   # C6 celesta sparkle
        (0.86, 1318.51, 0.16, 6.5),   # E6
        (0.97, 1567.98, 0.18, 5.5),   # G6
        (1.08, 2093.00, 0.15, 5.0),   # C7
    ]
    for t0, freq, amp, decay in notes:
        i0 = int(t0 * sr)
        for j in range(int(0.55 * sr)):
            if i0 + j >= n_melon:
                break
            tj = j / sr
            env = math.exp(-tj * decay) * (1 - math.exp(-tj * 120.0))
            v = (
                math.sin(2 * math.pi * freq * tj) * amp
                + math.sin(2 * math.pi * (freq * 4.0) * tj) * (amp * 0.25 * math.exp(-tj * 35.0))
            ) * env
            buf2[i0 + j] = max(-32700, min(32700, buf2[i0 + j] + int(v * 32767)))
    with wave.open(str(melon_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf2.tobytes())

    return watch_wav, melon_wav


def build_clean_timeline(raw_mp3: Path, alignment: dict):
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]

    full_wav = ASSETS_DIR / "vo_slow_full.wav"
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
        (max(abs(x) for x in samples[w * win : (w + 1) * win]) if samples[w * win : (w + 1) * win] else 0) < 180
        for w in range(n_wins)
    ]

    cursor = 0
    step_clips = []

    FIXED_STARTS = {
        "hook": 0.12,
        "w1": 4.02,
        "w2": 6.39,
        "w3": 8.64,
        "w4": 11.53,
        "w5": 13.42,
        "w6": 15.67,
        "w7": 17.49,
        "w8": 19.80,
        "w9": 22.88,
        "full": 24.98,
    }

    for key, text in STEPS:
        idx0 = FULL_TEXT.find(text, cursor)
        idx1 = idx0 + len(text) - 1
        cursor = idx1 + 1

        last_spoken_idx = idx1 - 1 if text[-1] in ".。" else idx1
        t0 = max(0.0, starts[idx0] - 0.06)
        t1 = ends[last_spoken_idx] + 0.08

        w0 = max(0, int(t0 / 0.01))
        w1 = min(n_wins, int(t1 / 0.01))
        while w0 < w1 and silent_win[w0]:
            w0 += 1
        w0 = max(0, w0 - 6)

        out_samples = array.array("h")
        keep_wins = 14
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

        clip_wav = ASSETS_DIR / f"step_{key}.wav"
        with wave.open(str(clip_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(out_samples.tobytes())

        tempo = 1.16 if key == "hook" else 1.00
        clip_final = ASSETS_DIR / f"step_{key}_final.wav"
        raw_dur = len(out_samples) / sr
        est_dur = raw_dur / tempo
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(clip_wav),
                "-filter:a", f"atempo={tempo:.2f},afade=t=in:st=0:d=0.015,afade=t=out:st={max(0.05, est_dur - 0.04):.3f}:d=0.04",
                "-ar", "44100", "-ac", "2",
                str(clip_final),
            ],
            check=True,
        )
        probe = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(clip_final)]
        ).decode().strip()
        dur = float(probe)

        start_sec = FIXED_STARTS[key]
        end_sec = round(start_sec + dur, 2)
        tap_sec = round(max(0.0, start_sec - 0.10), 2) if key != "full" else 24.91
        step_clips.append({
            "key": key,
            "text": text,
            "tap": tap_sec,
            "start": start_sec,
            "end": end_sec,
            "dur": round(dur, 2),
            "wav": clip_final,
        })

    return step_clips, 32.0


def build_seamless_storybook_bgm(total_dur: float) -> Path:
    """Stitches bgm_storybook_part1 (0..13.2s) and bgm_storybook_part2 (0..11.2s) with zero gaps across all 32.0s."""
    p1 = SFX_CUSTOM / "bgm_storybook_part1.mp3"
    p2 = SFX_CUSTOM / "bgm_storybook_part2.mp3"
    out_bgm = ASSETS_DIR / "bgm_storybook_32s.wav"

    # Active musical content in p1 is 0..13.2s; in p2 is 0..11.2s.
    # Segment A: p1 (0..13.2s) -> plays 0.0s .. 13.2s
    # Segment B: p2 (0..11.2s, volume=1.45) -> plays 11.4s .. 22.6s
    # Segment C: p1 (0..11.8s) -> plays 20.8s .. 32.0s
    filter_complex = (
        "[0:a]atrim=0:13.2,asetpts=PTS-STARTPTS,volume=1.15,afade=t=in:st=0:d=0.5,afade=t=out:st=11.2:d=2.0[a0];"
        "[1:a]atrim=0:11.2,asetpts=PTS-STARTPTS,volume=1.55,afade=t=in:st=0:d=1.8,afade=t=out:st=9.2:d=2.0,adelay=11400|11400[a1];"
        "[0:a]atrim=0:11.5,asetpts=PTS-STARTPTS,volume=1.25,afade=t=in:st=0:d=1.8,afade=t=out:st=9.8:d=1.7,adelay=20800|20800[a2];"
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
    watch_wav, melon_wav = synthesize_clean_story_sfx()

    sfx_page_tap = SFX_CUSTOM / "sfx_soft_page_tap.mp3"
    sfx_shop_coin = SFX_CUSTOM / "sfx_shop_coin.mp3"
    sfx_paper_parcel = SFX_CUSTOM / "sfx_paper_parcel.mp3"
    sfx_sight_gliss = SFX_CUSTOM / "sfx_sight_gliss.mp3"

    inputs = ["-i", str(bgm_wav)]
    filter_parts = [
        "[0:a]volume=0.46[bgm]"
    ]
    mix_labels = ["[bgm]"]
    idx = 1

    tap_pitches = {
        "w1": 0.96,
        "w2": 1.04,
        "w3": 0.92,
        "w4": 1.08,
        "w5": 1.00,
        "w6": 1.06,
        "w7": 0.94,
        "w8": 1.10,
        "w9": 1.15,
    }

    for sc in step_clips:
        inputs += ["-i", str(sc["wav"])]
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
                f"[{idx}:a]asetrate={rate},aresample=44100,volume=0.24,adelay={d_ms}|{d_ms}[{slbl}]"
            )
            mix_labels.append(f"[{slbl}]")
            idx += 1

    story_foley = [
        # w4 (马上): Clean antique brass pocket-watch tick-tock + chime
        (11.60, watch_wav, 0.34, "afade=t=out:st=1.0:d=0.3"),
        # w5 (要去买): Vintage shopkeeper bell + gold coin clink
        (13.55, sfx_shop_coin, 0.16, "afade=t=out:st=1.0:d=0.4"),
        # w6 (东西): Cozy brown-paper grocery parcel rustle
        (15.75, sfx_paper_parcel, 0.22, "afade=t=out:st=0.9:d=0.4"),
        # w8 (那些麻瓜): Two wooden marimba bounces + celesta transformation sparkle
        (19.82, melon_wav, 0.36, "afade=t=out:st=1.3:d=0.3"),
        # w9 (看见): Delicate harp glissando flourish
        (22.92, sfx_sight_gliss, 0.22, "afade=t=out:st=1.2:d=0.4"),
        # Full sentence read-through (24.91s): Warm lower-octave harp flourish
        (24.85, sfx_sight_gliss, 0.26, "asetrate=36750,aresample=44100,afade=t=out:st=1.3:d=0.4"),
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
    print(f"Wrote upgraded {out_mp3}")


if __name__ == "__main__":
    raw_mp3, alignment = fetch_single_pass()
    step_clips, total_dur = build_clean_timeline(raw_mp3, alignment)
    mix_soundtrack(step_clips, total_dur)
