#!/usr/bin/env python3
import json
import math
import struct
import subprocess
import wave
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = PROJECT_ROOT / "engine/public/decode_challenge"
RAW_MP3 = PUBLIC_DIR / "narration_raw.mp3"
RAW_ALIGN = PUBLIC_DIR / "narration_raw_alignment.json"
PATCH_MP3 = PUBLIC_DIR / "sen_patch.mp3"
PATCH_ALIGN = PUBLIC_DIR / "sen_patch_alignment.json"

def load_wav_44k(mp3_path: Path, wav_out: Path):
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(mp3_path),
        "-ac", "1", "-ar", "44100", "-sample_fmt", "s16",
        str(wav_out)
    ], check=True)
    with wave.open(str(wav_out), "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        samples = list(struct.unpack(f"<{n}h", w.readframes(n)))
    return sr, samples

def parse_words(align_dict):
    chars = align_dict["characters"]
    starts = align_dict["character_start_times_seconds"]
    ends = align_dict["character_end_times_seconds"]
    words = []
    cur, ws, we = [], None, None
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur:
                words.append({"word": "".join(cur), "start": ws, "end": we})
                cur, ws, we = [], None, None
        else:
            if ws is None:
                ws = s
            we = e
            cur.append(c)
    if cur:
        words.append({"word": "".join(cur), "start": ws, "end": we})
    return words

def main():
    sr, raw_samples = load_wav_44k(RAW_MP3, Path("/tmp/raw_44k.wav"))
    _, patch_samples = load_wav_44k(PATCH_MP3, Path("/tmp/patch_44k.wav"))

    with open(RAW_ALIGN, "r", encoding="utf-8") as f:
        raw_words = parse_words(json.load(f))
    with open(PATCH_ALIGN, "r", encoding="utf-8") as f:
        patch_words = parse_words(json.load(f))

    print("Patch words:")
    for i, pw in enumerate(patch_words):
        print(f"  P{i:02d}: {pw['word']:15s} {pw['start']:.2f}s - {pw['end']:.2f}s")

    # Find "Three".."sēn." in patch_words
    # In patch: "Two trees make woods, 林 (lín). Three trees make a deep forest, sēn. Two walking legs"
    p_three_idx = next(i for i, w in enumerate(patch_words) if w["word"] == "Three")
    p_sen_idx = next(i for i, w in enumerate(patch_words) if "sēn" in w["word"])
    patch_t0 = patch_words[p_three_idx]["start"] - 0.04
    patch_t1 = patch_words[p_sen_idx]["end"] + 0.08

    # In raw_words: replace from index 29 ("Three") through index 36 ("(sēn).")
    r_three_idx = 29
    r_sen_idx = 36
    raw_t0 = raw_words[r_three_idx]["start"] - 0.02
    raw_t1 = raw_words[r_sen_idx]["end"] + 0.02

    # Build combined timeline before silence compression:
    # Part A: raw [0 .. raw_t0]
    # Part B: patch [patch_t0 .. patch_t1]
    # Part C: raw [raw_t1 .. end]
    sA = raw_samples[:int(raw_t0 * sr)]
    sB = patch_samples[int(patch_t0 * sr):int(patch_t1 * sr)]
    sC = raw_samples[int(raw_t1 * sr):]

    combined_samples = sA + sB + sC
    shift_B = raw_t0 - patch_t0
    dur_B = patch_t1 - patch_t0
    shift_C = (raw_t0 + dur_B) - raw_t1

    combined_words = []
    for i, w in enumerate(raw_words):
        if i < r_three_idx:
            combined_words.append(dict(w))
        elif i == r_three_idx:
            for j in range(p_three_idx, p_sen_idx + 1):
                pw = dict(patch_words[j])
                pw["start"] += shift_B
                pw["end"] += shift_B
                if "sēn" in pw["word"]:
                    pw["word"] = "森 (sēn)."
                combined_words.append(pw)
        elif i > r_sen_idx:
            nw = dict(w)
            nw["start"] += shift_C
            nw["end"] += shift_C
            combined_words.append(nw)

    # Now compress silent gaps > 0.20s down to a natural 0.14s breath!
    win_size = int(0.02 * sr) # 20ms
    num_wins = len(combined_samples) // win_size
    is_silent = []
    for w_idx in range(num_wins):
        seg = combined_samples[w_idx * win_size : (w_idx + 1) * win_size]
        rms_val = math.sqrt(sum(x * x for x in seg) / len(seg)) if seg else 0
        db = 20 * math.log10(max(rms_val, 1) / 32768.0)
        is_silent.append(db < -36.0)

    keep_intervals = []
    max_silence_wins = 8 # 160ms max pause (80ms before + 80ms after)
    i = 0
    cur_keep_start = 0
    while i < num_wins:
        if is_silent[i]:
            j = i
            while j < num_wins and is_silent[j]:
                j += 1
            sil_len = j - i
            if sil_len > max_silence_wins:
                cut_start_win = i + 4
                cut_end_win = j - 4
                keep_intervals.append((cur_keep_start * 0.02, cut_start_win * 0.02))
                cur_keep_start = cut_end_win
            i = j
        else:
            i += 1
    keep_intervals.append((cur_keep_start * 0.02, len(combined_samples) / sr))

    new_samples = []
    time_map = []
    xfade_samples = int(0.010 * sr)

    for k, (t0, t1) in enumerate(keep_intervals):
        s0 = int(t0 * sr)
        s1 = int(t1 * sr)
        if s1 <= s0:
            continue
        chunk = combined_samples[s0:s1]
        new_start_sec = len(new_samples) / sr
        if k > 0 and len(new_samples) >= xfade_samples and len(chunk) >= xfade_samples:
            for x in range(xfade_samples):
                u = x / xfade_samples
                new_samples[len(new_samples) - xfade_samples + x] = int(
                    new_samples[len(new_samples) - xfade_samples + x] * (1 - u) + chunk[x] * u
                )
            new_samples.extend(chunk[xfade_samples:])
        else:
            new_samples.extend(chunk)
        new_end_sec = len(new_samples) / sr
        time_map.append((t0, t1, new_start_sec, new_end_sec))

    spliced_dur = len(new_samples) / sr
    spliced_wav = Path("/tmp/narration_spliced_v2.wav")
    with wave.open(str(spliced_wav), "wb") as out_w:
        out_w.setnchannels(1)
        out_w.setsampwidth(2)
        out_w.setframerate(sr)
        out_w.writeframes(struct.pack(f"<{len(new_samples)}h", *new_samples))

    SPEED = 1.25
    master_mp3 = PUBLIC_DIR / "narration_master.mp3"
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(spliced_wav),
        "-filter:a", f"atempo={SPEED},volume=1.18",
        "-c:a", "libmp3lame", "-b:a", "192k",
        str(master_mp3)
    ], check=True)

    def map_time(t):
        for orig_s, orig_e, new_s, new_e in time_map:
            if orig_s <= t <= orig_e:
                ratio = (t - orig_s) / max(1e-6, orig_e - orig_s)
                return (new_s + ratio * (new_e - new_s)) / SPEED
            if t < orig_s:
                return new_s / SPEED
        return time_map[-1][3] / SPEED

    mapped_words = []
    for w in combined_words:
        mapped_words.append({
            "word": w["word"],
            "start": round(map_time(w["start"]), 3),
            "end": round(map_time(w["end"]), 3),
        })

    final_dur = spliced_dur / SPEED
    master_align = {
        "durationSeconds": round(final_dur, 3),
        "durationFrames60": int(round(final_dur * 60)),
        "speedFactor": SPEED,
        "words": mapped_words,
    }
    with open(PUBLIC_DIR / "narration_master_alignment.json", "w", encoding="utf-8") as f:
        json.dump(master_align, f, indent=2, ensure_ascii=False)

    print(f"Final master v2 duration: {final_dur:.2f}s ({master_align['durationFrames60']} frames @ 60fps)")
    for idx, w in enumerate(mapped_words):
        print(f"{idx:03d}: {w['word']:18s} {w['start']:6.2f}s - {w['end']:6.2f}s (frame {int(round(w['start']*60)):4d})")

if __name__ == "__main__":
    main()
