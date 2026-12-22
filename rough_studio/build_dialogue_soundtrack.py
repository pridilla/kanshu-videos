#!/usr/bin/env python3
"""
build_dialogue_soundtrack.py
Builds a tight, fast-paced, zero-dead-air 4-scene dialogue soundtrack WITH warm
magical storybook background music and subtle transition foley for:
  "You're a Wizard, Harry!" (Hagrid & Harry in the Stormy Hut)
Also outputs rough_studio/assets/dialogue_timings.json and rough_studio/src/dialogue_timings_data.js
so wizard_dialogue.js dynamically locks its scene cuts, camera beats, mouth movements,
and Rough Notation highlights 1:1 to the tightened audio timeline.
"""
import array
import base64
import json
import math
import os
import subprocess
import urllib.request
import wave
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent
VIDEOS_DIR = STUDIO_DIR.parent
ASSETS_DIR = STUDIO_DIR / "assets"
SFX_CUSTOM = ASSETS_DIR / "sfx_custom"
DIALOGUE_DIR = ASSETS_DIR / "dialogue_vo"
DIALOGUE_DIR.mkdir(parents=True, exist_ok=True)
SFX_CUSTOM.mkdir(parents=True, exist_ok=True)

VOICE_HAGRID = "JBFqnCBsd6RMkjVDRZzb"  # George - deep, warm resonant storyteller
VOICE_HARRY = "TX3LPaxmHKxFdv7VOQHJ"   # Liam - youthful, energetic boyish voice
FALLBACK_VOICE = "tnSpp4vdxKPjI9w0GnoV"

SCENE_SPECS = [
    {
        "id": "scene1",
        "speaker": "Hagrid",
        "lead_in": 0.18,   # Tight 180ms door-impact lead-in before Hagrid speaks
        "tail_out": 0.16,  # Tight 160ms tail before whip-cut to Harry
        "tempo": 1.06,
        "voice_id": VOICE_HAGRID,
        "fallback_voice_id": FALLBACK_VOICE,
        "prompt_text": "[booming, warm, excited giant voice] 哈利，你是个巫师！",
        "clean_zh": "哈利，你是个巫师！",
        "tokens": ["哈利", "你是", "个", "巫师"],
        "stability": 0.38,
        "similarity_boost": 0.82,
        "style": 0.45,
    },
    {
        "id": "scene2",
        "speaker": "Harry",
        "lead_in": 0.12,   # Immediate reaction after whip-cut
        "tail_out": 0.15,
        "tempo": 1.08,
        "voice_id": VOICE_HARRY,
        "fallback_voice_id": FALLBACK_VOICE,
        "prompt_text": "[shocked, gasping young boy voice in disbelief] 我？不可能！你搞错了。",
        "clean_zh": "我？不可能！你搞错了。",
        "tokens": ["我", "不可能", "你", "搞错了"],
        "stability": 0.32,
        "similarity_boost": 0.80,
        "style": 0.50,
    },
    {
        "id": "scene3",
        "speaker": "Hagrid",
        "lead_in": 0.12,   # Immediate counter from Hagrid thrusting the letter
        "tail_out": 0.15,
        "tempo": 1.07,
        "voice_id": VOICE_HAGRID,
        "fallback_voice_id": FALLBACK_VOICE,
        "prompt_text": "[warm, proud, reassuring giant voice] 看这封信！魔法学校在等你。",
        "clean_zh": "看这封信！魔法学校在等你。",
        "tokens": ["看", "这封信", "魔法学校", "在等你"],
        "stability": 0.40,
        "similarity_boost": 0.82,
        "style": 0.42,
    },
    {
        "id": "scene4",
        "speaker": "Harry",
        "lead_in": 0.12,   # Immediate excited response from Harry
        "tail_out": 0.38,  # Short hero hold on the Hogwarts scroll at the end
        "tempo": 1.06,
        "voice_id": VOICE_HARRY,
        "fallback_voice_id": FALLBACK_VOICE,
        "prompt_text": "[amazed, thrilled, joyful young boy voice] 太酷了！我跟你走！",
        "clean_zh": "太酷了！我跟你走！",
        "tokens": ["太酷了", "我", "跟你", "走"],
        "stability": 0.34,
        "similarity_boost": 0.80,
        "style": 0.52,
    },
]


def get_api_key() -> str:
    for env_path in [VIDEOS_DIR / ".env", VIDEOS_DIR.parent / ".env", Path.home() / ".env"]:
        try:
            if env_path.exists():
                for line in env_path.read_text(encoding="utf-8").splitlines():
                    line = line.strip()
                    if line and not line.startswith("#") and "=" in line:
                        k, v = line.split("=", 1)
                        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
        except PermissionError:
            continue
    key = os.getenv("ELEVENLABS_API_KEY")
    if not key:
        raise RuntimeError("ELEVENLABS_API_KEY not found")
    return key


def fetch_tts_with_timestamps(scene_spec: dict, force: bool = False):
    sid = scene_spec["id"]
    raw_mp3 = DIALOGUE_DIR / f"{sid}_dialogue_raw.mp3"
    raw_json = DIALOGUE_DIR / f"{sid}_dialogue_align.json"
    if not force and raw_mp3.exists() and raw_json.exists() and raw_mp3.stat().st_size > 1000:
        print(f"Using cached {raw_mp3.name}")
        return raw_mp3, json.loads(raw_json.read_text(encoding="utf-8"))

    api_key = get_api_key()
    for vid in [scene_spec["voice_id"], scene_spec["fallback_voice_id"]]:
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps"
        payload = {
            "text": scene_spec["prompt_text"],
            "model_id": "eleven_v3",
            "voice_settings": {
                "stability": scene_spec["stability"],
                "similarity_boost": scene_spec["similarity_boost"],
                "style": scene_spec["style"],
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
        try:
            print(f"Requesting {sid} ({scene_spec['speaker']}) from ElevenLabs (voice={vid})...")
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            raw_mp3.write_bytes(base64.b64decode(data["audio_base64"]))
            alignment = data.get("normalized_alignment") or data.get("alignment")
            raw_json.write_text(json.dumps(alignment, indent=2, ensure_ascii=False), encoding="utf-8")
            return raw_mp3, alignment
        except Exception as e:
            print(f"Voice {vid} failed ({e}), trying fallback...")
            if vid == scene_spec["fallback_voice_id"]:
                raise


def get_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]
    ).decode().strip()
    return float(out)


def tighten_speech_wav(raw_mp3: Path, out_wav: Path, tempo: float, max_internal_pause: float = 0.09) -> tuple[float, list[tuple[float, float]]]:
    """
    Converts raw_mp3 to 44.1kHz mono WAV, preserves 100% of every spoken consonant/vowel
    (never clips the start or end syllable), compresses any internal silence > max_internal_pause
    down to max_internal_pause, and applies a brisk conversational tempo.
    Returns (final_duration_sec, time_map) so we can map raw timestamps -> tightened timestamps.
    """
    tmp_wav = out_wav.with_suffix(".tmp_mono.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3), "-ar", "44100", "-ac", "1", str(tmp_wav)],
        check=True,
    )
    with wave.open(str(tmp_wav), "rb") as wf:
        sr = wf.getframerate()
        n_frames = wf.getnframes()
        samples = array.array("h")
        samples.frombytes(wf.readframes(n_frames))
    tmp_wav.unlink(missing_ok=True)

    # Compute RMS in 10ms windows
    win = int(sr * 0.01)
    n_wins = max(1, len(samples) // win)
    rms = []
    for w in range(n_wins):
        chunk = samples[w * win : (w + 1) * win]
        s2 = sum(int(x) * int(x) for x in chunk) / max(1, len(chunk))
        rms.append(math.sqrt(s2))

    # Threshold for active speech vs pause (~ -43 dBFS = 230 in int16)
    thresh = 210.0
    active = [r > thresh for r in rms]

    # Find first and last active window, keeping a generous 40ms pre-roll and 70ms post-roll
    first_w = next((i for i, a in enumerate(active) if a), 0)
    last_w = next((i for i in range(len(active) - 1, -1, -1) if active[i]), len(active) - 1)
    start_w = max(0, first_w - 4)
    end_w = min(len(active) - 1, last_w + 7)

    max_pause_wins = max(1, int(round(max_internal_pause / 0.01)))
    out_samples = array.array("h")
    time_map = []  # (raw_sec, compressed_sec_before_tempo)

    silent_run = 0
    out_sec = 0.0
    for w in range(start_w, end_w + 1):
        raw_t = w * 0.01
        time_map.append((raw_t, out_sec))
        if not active[w]:
            silent_run += 1
            if silent_run > max_pause_wins:
                continue
        else:
            silent_run = 0
        chunk = samples[w * win : (w + 1) * win]
        out_samples.extend(chunk)
        out_sec += len(chunk) / sr

    comp_wav = out_wav.with_suffix(".comp.wav")
    with wave.open(str(comp_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(out_samples.tobytes())

    flt = f"atempo={tempo:.4f},pan=stereo|c0=c0|c1=c0" if abs(tempo - 1.0) > 0.01 else "pan=stereo|c0=c0|c1=c0"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(comp_wav),
            "-filter:a", flt,
            "-ar", "44100", "-ac", "2",
            str(out_wav),
        ],
        check=True,
    )
    comp_wav.unlink(missing_ok=True)
    final_dur = get_duration(out_wav)
    return final_dur, time_map


def map_raw_to_tight(raw_t: float, time_map: list[tuple[float, float]], tempo: float) -> float:
    if not time_map:
        return raw_t / tempo
    for r_t, c_t in time_map:
        if r_t >= raw_t:
            return c_t / tempo
    return time_map[-1][1] / tempo


def process_scene_clip(scene_spec: dict, raw_mp3: Path, alignment: dict):
    sid = scene_spec["id"]
    tempo = scene_spec["tempo"]
    final_wav = DIALOGUE_DIR / f"{sid}_dialogue_final.wav"

    raw_dur = get_duration(raw_mp3)
    dur, time_map = tighten_speech_wav(raw_mp3, final_wav, tempo=tempo, max_internal_pause=0.09)

    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])
    zh_indices = [i for i, ch in enumerate(chars) if "\u4e00" <= ch <= "\u9fff"]

    full_str = "".join(chars)
    token_speak_at = []
    if zh_indices:
        zh_first = zh_indices[0]
        zh_last = zh_indices[-1]
        align_t0 = starts[zh_first]
        align_span = max(0.4, ends[zh_last] - align_t0)
        search_from = zh_first
        for tk in scene_spec["tokens"]:
            pos = full_str.find(tk, search_from)
            if pos < 0:
                pos = full_str.find(tk)
            if pos >= 0 and pos < len(starts):
                # Map alignment proportion onto raw audio duration, then through pause compression
                frac = max(0.0, (starts[pos] - align_t0) / align_span)
                est_raw_t = frac * (raw_dur * 0.88)
                tight_t = map_raw_to_tight(est_raw_t, time_map, tempo)
                rel_t = scene_spec["lead_in"] + tight_t
                search_from = pos + len(tk)
            else:
                rel_t = scene_spec["lead_in"] + 0.15
            token_speak_at.append(round(rel_t, 2))
    else:
        for k in range(len(scene_spec["tokens"])):
            token_speak_at.append(round(scene_spec["lead_in"] + k * (dur / 4.0), 2))

    return final_wav, round(dur, 3), token_speak_at


def synthesize_cinematic_foley():
    """Synthesizes subtle foley accents for door slam, whip transitions, and spell sparkle."""
    sr = 44100

    # 1. Door Crash + Thunder Thud (Scene 1 start)
    crash_wav = DIALOGUE_DIR / "sfx_door_thunder.wav"
    n1 = int(sr * 1.1)
    buf1 = array.array("h", [0] * n1)
    for i in range(n1):
        tj = i / sr
        thud = math.exp(-tj * 11.0) * (
            math.sin(2 * math.pi * 62.0 * tj) * 0.50
            + math.sin(2 * math.pi * 118.0 * tj) * 0.28
            + math.sin(2 * math.pi * 210.0 * tj) * math.exp(-tj * 24.0) * 0.22
        )
        buf1[i] = max(-32700, min(32700, int(thud * 0.65 * 32767)))
    with wave.open(str(crash_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf1.tobytes())

    # 2. Snappy Whip-Cut Whoosh (at scene cuts)
    whip_wav = DIALOGUE_DIR / "sfx_whip_transition.wav"
    n2 = int(sr * 0.34)
    buf2 = array.array("h", [0] * n2)
    for i in range(n2):
        tj = i / sr
        u = tj / 0.34
        env = math.sin(u * math.pi) ** 1.6
        freq = 190 + 580 * math.sin(u * math.pi)
        v = (math.sin(2 * math.pi * freq * tj) * 0.24 + math.sin(2 * math.pi * (freq * 1.5) * tj) * 0.12) * env
        buf2[i] = max(-32700, min(32700, int(v * 32767)))
    with wave.open(str(whip_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf2.tobytes())

    # 3. Umbrella Spell Sparkle Arpeggio (Scene 4)
    spell_wav = DIALOGUE_DIR / "sfx_umbrella_spell.wav"
    n4 = int(sr * 1.2)
    buf4 = array.array("h", [0] * n4)
    arp = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00]
    for k, freq in enumerate(arp):
        t0 = 0.02 + k * 0.06
        i0 = int(t0 * sr)
        for j in range(int(0.55 * sr)):
            if i0 + j >= n4:
                break
            tj = j / sr
            env = math.exp(-tj * 6.5) * (1 - math.exp(-tj * 110.0))
            v = (math.sin(2 * math.pi * freq * tj) * 0.16 + math.sin(2 * math.pi * freq * 2.0 * tj) * 0.06) * env
            buf4[i0 + j] = max(-32700, min(32700, buf4[i0 + j] + int(v * 32767)))
    with wave.open(str(spell_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf4.tobytes())

    return crash_wav, whip_wav, spell_wav


def build_magical_bgm(total_dur: float) -> Path:
    """Builds a warm, magical chamber harp & celesta background music bed tailored to total_dur."""
    p1 = SFX_CUSTOM / "bgm_storybook_part1.mp3"
    p2 = SFX_CUSTOM / "bgm_storybook_part2.mp3"
    bgm_wav = DIALOGUE_DIR / "bgm_dialogue.wav"
    pitch = 1.035
    rate = int(round(44100 * pitch))
    inv_tempo = 1.0 / pitch
    fade_out_st = max(1.0, total_dur - 1.4)
    filter_bgm = (
        f"[1:a]atrim=0.4:8.5,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
        f"volume=1.25,afade=t=in:st=0:d=0.25,afade=t=out:st=6.2:d=1.6[a0];"
        f"[0:a]atrim=2.0:12.0,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
        f"volume=1.20,afade=t=in:st=0:d=1.4,afade=t=out:st=8.0:d=1.5,adelay=5800|5800[a1];"
        f"[a0][a1]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,"
        f"extrastereo=m=1.18,afade=t=out:st={fade_out_st:.2f}:d=1.3,atrim=0:{total_dur:.2f}[bgm]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(p1),
            "-i", str(p2),
            "-filter_complex", filter_bgm,
            "-map", "[bgm]",
            "-ar", "44100", "-ac", "2",
            str(bgm_wav),
        ],
        check=True,
    )
    return bgm_wav


def main():
    crash_wav, whip_wav, spell_wav = synthesize_cinematic_foley()

    cur_t = 0.0
    timeline_scenes = []

    for spec in SCENE_SPECS:
        raw_mp3, align = fetch_tts_with_timestamps(spec)
        final_wav, clip_dur, token_speak_at = process_scene_clip(spec, raw_mp3, align)

        t0 = round(cur_t, 2)
        vo_start = round(t0 + spec["lead_in"], 2)
        vo_end = round(vo_start + clip_dur, 2)
        t1 = round(vo_end + spec["tail_out"], 2)

        timeline_scenes.append({
            "id": spec["id"],
            "speaker": spec["speaker"],
            "t0": t0,
            "t1": t1,
            "voStart": vo_start,
            "voEnd": vo_end,
            "localVoStart": round(spec["lead_in"], 2),
            "localVoEnd": round(spec["lead_in"] + clip_dur, 2),
            "tokenSpeakAt": token_speak_at,
            "wav": str(final_wav),
        })
        cur_t = t1
        print(
            f"  {spec['id']} ({spec['speaker']}): scene={t0:.2f}..{t1:.2f}s (dur={t1-t0:.2f}s) | "
            f"vo={vo_start:.2f}..{vo_end:.2f}s (speech={clip_dur:.2f}s) | tokens={token_speak_at}"
        )

    # Round total_dur to exact 24fps frame boundary
    total_dur = round(timeline_scenes[-1]["t1"], 2)
    timeline_scenes[-1]["t1"] = total_dur

    manifest = {"total_dur": total_dur, "scenes": timeline_scenes}
    (ASSETS_DIR / "dialogue_timings.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (STUDIO_DIR / "src" / "dialogue_timings_data.js").write_text(
        f"window.DIALOGUE_TIMINGS = {json.dumps(manifest, indent=2, ensure_ascii=False)};\n",
        encoding="utf-8",
    )

    bgm_wav = build_magical_bgm(total_dur)

    # Mix BGM + 4 Tightened Dialogue Clips + Subtle Foley Accents
    inputs = ["-i", str(bgm_wav)]
    filter_parts = ["[0:a]volume=0.42[bgm]"]
    mix_labels = ["[bgm]"]
    idx = 1

    # Door slam at t=0.02s
    inputs += ["-i", str(crash_wav)]
    filter_parts.append(f"[{idx}:a]volume=0.36,adelay=20|20[crash]")
    mix_labels.append("[crash]")
    idx += 1

    for s_i, sc in enumerate(timeline_scenes):
        inputs += ["-i", sc["wav"]]
        delay_ms = int(round(sc["voStart"] * 1000))
        lbl = f"vo{idx}"
        filter_parts.append(f"[{idx}:a]volume=1.85,adelay={delay_ms}|{delay_ms}[{lbl}]")
        mix_labels.append(f"[{lbl}]")
        idx += 1

        # Subtle whip-cut whoosh at each scene transition
        if s_i < len(timeline_scenes) - 1:
            inputs += ["-i", str(whip_wav)]
            d_whip = int(round(max(0.0, sc["t1"] - 0.14) * 1000))
            wlbl = f"whip{idx}"
            filter_parts.append(f"[{idx}:a]volume=0.28,adelay={d_whip}|{d_whip}[{wlbl}]")
            mix_labels.append(f"[{wlbl}]")
            idx += 1

    # Magic spell sparkle in Scene 4
    s4 = timeline_scenes[3]
    inputs += ["-i", str(spell_wav)]
    d_sp4 = int(round((s4["t0"] + 0.18) * 1000))
    filter_parts.append(f"[{idx}:a]volume=0.30,adelay={d_sp4}|{d_sp4}[spell4]")
    mix_labels.append("[spell4]")
    idx += 1

    n_mix = len(mix_labels)
    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n_mix}:duration=first:dropout_transition=0:normalize=0,"
        f"loudnorm=I=-14.8:TP=-1.5:LRA=9,atrim=0:{total_dur:.2f}[outa]"
    )

    out_mp3 = ASSETS_DIR / "dialogue_soundtrack.mp3"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *inputs,
            "-filter_complex", ";".join(filter_parts),
            "-map", "[outa]",
            "-ar", "44100", "-ac", "2", "-b:a", "192k",
            str(out_mp3),
        ],
        check=True,
    )
    print(f"Wrote tightened dialogue + BGM track: {out_mp3} ({total_dur}s)")


if __name__ == "__main__":
    main()
