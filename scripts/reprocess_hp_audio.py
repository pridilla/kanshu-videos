import json
import array
import wave
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "engine" / "public" / "book_walkthrough"

raw_mp3 = OUT_DIR / "hp_narration_raw.mp3"
raw_json = OUT_DIR / "hp_narration_raw_alignment.json"
raw_wav = OUT_DIR / "hp_raw.wav"

subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3), "-ar", "44100", "-ac", "1", str(raw_wav)],
    check=True,
)

alignment = json.loads(raw_json.read_text(encoding="utf-8"))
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
            words.append({"word": cur_word, "start": st if cur_start is None else cur_start, "end": cur_end})
            cur_word = ""
            cur_start = None
            cur_end = None
    else:
        if cur_start is None:
            cur_start = st
        cur_word += ch
        cur_end = en
if cur_word:
    words.append({"word": cur_word, "start": cur_start, "end": cur_end})

with wave.open(str(raw_wav), "rb") as wf:
    sr = wf.getframerate()
    n_frames = wf.getnframes()
    samples = array.array("h")
    samples.frombytes(wf.readframes(n_frames))

# Find true low-energy silence intervals (RMS < 260 in 10ms windows) longer than 0.16s
win_size = int(sr * 0.01)  # 10ms
n_wins = len(samples) // win_size
silent_wins = []
for w in range(n_wins):
    chunk = samples[w * win_size : (w + 1) * win_size]
    peak = max(abs(x) for x in chunk) if chunk else 0
    silent_wins.append(peak < 280)

# Group contiguous silent windows
cut_intervals = []  # (cut_start_sec, cut_end_sec)
i = 0
while i < n_wins:
    if silent_wins[i]:
        j = i
        while j < n_wins and silent_wins[j]:
            j += 1
        dur = (j - i) * 0.01
        # Only trim internal pauses longer than 0.18s, leaving 0.07s buffer on each side!
        if i > 0 and j < n_wins - 5 and dur > 0.18:
            c0 = (i * 0.01) + 0.06
            c1 = (j * 0.01) - 0.06
            if c1 > c0:
                cut_intervals.append((c0, c1))
        i = j
    else:
        i += 1

out_samples = array.array("h")
cursor_sample = 0
for c0, c1 in cut_intervals:
    s0 = int(round(c0 * sr))
    s1 = int(round(c1 * sr))
    if s0 > cursor_sample:
        out_samples.extend(samples[cursor_sample:s0])
    cursor_sample = s1

# Keep all remaining samples to the very end of the file so "Kanshu." is 100% preserved!
out_samples.extend(samples[cursor_sample:])

compact_wav = OUT_DIR / "hp_compact.wav"
with wave.open(str(compact_wav), "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(out_samples.tobytes())

speed = 1.30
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


def map_time(t_raw: float) -> float:
    shift = 0.0
    for c0, c1 in cut_intervals:
        if t_raw >= c1:
            shift += (c1 - c0)
        elif t_raw > c0:
            shift += (t_raw - c0)
    return max(0.0, (t_raw - shift) / speed)


adjusted_words = []
for w in words:
    st = round(map_time(w["start"]), 3)
    en = round(max(st + 0.03, map_time(w["end"])), 3)
    adjusted_words.append({"word": w["word"], "start": st, "end": en})

probe = subprocess.check_output(
    [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(master_mp3),
    ]
).decode().strip()
dur_sec = float(probe)
# Fix last word end to match actual audio end
adjusted_words[-1]["end"] = round(dur_sec - 0.08, 3)
dur_frames = int(round(dur_sec * 60)) + 15

master_align = {
    "durationSeconds": round(dur_sec, 3),
    "durationFrames60": dur_frames,
    "speedFactor": speed,
    "words": adjusted_words,
}
align_path = OUT_DIR / "hp_narration_alignment.json"
align_path.write_text(json.dumps(master_align, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Cut {len(cut_intervals)} silent gaps. Master duration: {dur_sec:.2f}s ({dur_frames} frames @ 60fps)")
for idx, aw in enumerate(adjusted_words):
    print(f"  [{idx:02d}] {aw['start']:6.2f}s - {aw['end']:6.2f}s (f{int(aw['start']*60):4d}) : {aw['word']}")
