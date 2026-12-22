import array
import json
import math
import subprocess
import wave
from pathlib import Path

VIDEOS_DIR = Path("/Users/peterridilla/Documents/fun/kanshu/videos")
ROUGH_DIR = VIDEOS_DIR / "rough_studio"
ZDOG_DIR = VIDEOS_DIR / "zdog_studio"


def synthesize_keyed_foley(sfx_dir: Path, pitch_mult: float, tag: str):
    """Synthesizes the 5 story foley stems transposed by pitch_mult so every spectral peak is shifted."""
    sr = 44100

    # 1. Owl Hoot + Marimba Pop (w1: 猫头鹰)
    owl_wav = sfx_dir / f"sfx_owl_hoot_{tag}.wav"
    n1 = int(sr * 1.4)
    buf1 = array.array("h", [0] * n1)
    pops = [
        (0.04, 523.25 * pitch_mult, 0.24, 15.5),
        (0.18, 659.25 * pitch_mult, 0.24, 15.5),
    ]
    for t0, freq, amp, dec in pops:
        i0 = int(t0 * sr)
        for j in range(int(0.35 * sr)):
            if i0 + j >= n1:
                break
            tj = j / sr
            env = math.exp(-tj * dec) * (1 - math.exp(-tj * 120.0))
            v = (
                math.sin(2 * math.pi * freq * tj)
                + 0.28 * math.sin(2 * math.pi * freq * 3.98 * tj) * math.exp(-tj * 33)
            ) * amp * env
            buf1[i0 + j] = max(-32700, min(32700, buf1[i0 + j] + int(v * 32767)))

    hoots = [
        (0.41, 0.23, 587.33 * pitch_mult, 554.37 * pitch_mult, 0.22),
        (0.69, 0.43, 587.33 * pitch_mult, 493.88 * pitch_mult, 0.25),
    ]
    for t0, dur, f0, f1, amp in hoots:
        i0 = int(t0 * sr)
        for j in range(int(dur * sr)):
            if i0 + j >= n1:
                break
            tj = j / sr
            u = tj / dur
            freq = f0 + (f1 - f0) * (u * u)
            env = math.sin(u * math.pi) ** 1.4
            v = (
                math.sin(2 * math.pi * freq * tj) * 0.84
                + math.sin(2 * math.pi * freq * 2 * tj) * 0.16
            ) * amp * env
            buf1[i0 + j] = max(-32700, min(32700, buf1[i0 + j] + int(v * 32767)))
    with wave.open(str(owl_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf1.tobytes())

    # 2. Midnight Clock Bell Chime + Starry Celesta (w2: 半夜)
    mid_wav = sfx_dir / f"sfx_midnight_{tag}.wav"
    n2 = int(sr * 1.5)
    buf2 = array.array("h", [0] * n2)
    chimes = [
        (0.05, 523.25 * pitch_mult, 0.22, 3.1),
        (0.05, 1046.50 * pitch_mult, 0.14, 4.4),
        (0.37, 1318.51 * pitch_mult, 0.14, 5.8),
        (0.53, 1567.98 * pitch_mult, 0.14, 5.8),
        (0.69, 2093.00 * pitch_mult, 0.12, 5.3),
    ]
    for t0, freq, amp, dec in chimes:
        i0 = int(t0 * sr)
        for j in range(int(1.1 * sr)):
            if i0 + j >= n2:
                break
            tj = j / sr
            env = math.exp(-tj * dec) * (1 - math.exp(-tj * 90.0))
            v = (
                math.sin(2 * math.pi * freq * tj)
                + 0.22 * math.sin(2 * math.pi * freq * 2.75 * tj) * math.exp(-tj * 12)
            ) * amp * env
            buf2[i0 + j] = max(-32700, min(32700, buf2[i0 + j] + int(v * 32767)))
    with wave.open(str(mid_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf2.tobytes())

    # 3. Wooden Window Shutter Latch Open (w4: 窗口)
    win_wav = sfx_dir / f"sfx_window_{tag}.wav"
    n4 = int(sr * 1.1)
    buf4 = array.array("h", [0] * n4)
    for t0, freq, amp in [
        (0.05, 340.0 * pitch_mult, 0.26),
        (0.14, 480.0 * pitch_mult, 0.22),
        (0.31, 784.0 * pitch_mult, 0.16),
    ]:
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
    seal_wav = sfx_dir / f"sfx_wax_seal_{tag}.wav"
    n7 = int(sr * 1.2)
    buf7 = array.array("h", [0] * n7)
    for t0, freq, amp, dec in [
        (0.12, 165.0 * pitch_mult, 0.34, 22.0),
        (0.14, 330.0 * pitch_mult, 0.22, 28.0),
        (0.29, 880.0 * pitch_mult, 0.16, 6.8),
        (0.41, 1318.5 * pitch_mult, 0.14, 6.8),
    ]:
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
    magic_wav = sfx_dir / f"sfx_wand_magic_{tag}.wav"
    n8 = int(sr * 1.6)
    buf8 = array.array("h", [0] * n8)
    arp = [587.33, 739.99, 880.00, 1174.66, 1479.98, 1760.00, 2349.32]
    for k, base_freq in enumerate(arp):
        freq = base_freq * pitch_mult
        t0 = 0.04 + k * 0.083
        i0 = int(t0 * sr)
        for j in range(int(0.75 * sr)):
            if i0 + j >= n8:
                break
            tj = j / sr
            env = math.exp(-tj * 5.1) * (1 - math.exp(-tj * 110.0))
            v = (
                math.sin(2 * math.pi * freq * tj) * 0.16
                + math.sin(2 * math.pi * freq * 2.0 * tj) * 0.06
            ) * env
            buf8[i0 + j] = max(-32700, min(32700, buf8[i0 + j] + int(v * 32767)))
    with wave.open(str(magic_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf8.tobytes())

    return owl_wav, mid_wav, win_wav, seal_wav, magic_wav


def build_fresh_bgm(assets_dir: Path, total_dur: float, variant: str) -> Path:
    sfx_custom = assets_dir / "sfx_custom"
    p1 = sfx_custom / "bgm_storybook_part1.mp3"
    p2 = sfx_custom / "bgm_storybook_part2.mp3"
    out_bgm = assets_dir / f"bgm_owl_{variant}.wav"

    if variant == "rough":
        # Variant A (Rough.js): Start with Part 2 (magical chamber harp), then Part 1 offset at +2.4s, then Part 2 finale,
        # transposed +1 semitone (pitch = 1.059463) with warm stereo widening.
        pitch = 1.059463
        rate = int(round(44100 * pitch))
        inv_tempo = 1.0 / pitch
        filter_complex = (
            f"[1:a]atrim=0.4:12.6,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
            f"volume=1.38,afade=t=in:st=0:d=0.4,afade=t=out:st=10.2:d=2.0[a0];"
            f"[0:a]atrim=2.4:15.4,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
            f"volume=1.22,afade=t=in:st=0:d=1.8,afade=t=out:st=11.0:d=2.0,adelay=10200|10200[a1];"
            f"[1:a]atrim=2.0:12.5,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
            f"volume=1.42,afade=t=in:st=0:d=1.8,afade=t=out:st=8.5:d=1.8,adelay=20500|20500[a2];"
            f"[a0][a1][a2]amix=inputs=3:duration=longest:dropout_transition=0:normalize=0,"
            f"extrastereo=m=1.18,atrim=0:{total_dur:.2f}[bgm]"
        )
    else:
        # Variant B (Zdog): Start with Part 1 offset at +4.0s, then Part 2 offset at +1.2s, then Part 1 offset at +8.0s,
        # transposed -1 semitone (pitch = 0.943874) with warm low-mid resonance.
        pitch = 0.943874
        rate = int(round(44100 * pitch))
        inv_tempo = 1.0 / pitch
        filter_complex = (
            f"[0:a]atrim=4.0:17.2,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
            f"volume=1.24,afade=t=in:st=0:d=0.4,afade=t=out:st=11.2:d=2.0[a0];"
            f"[1:a]atrim=1.2:12.4,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
            f"volume=1.50,afade=t=in:st=0:d=1.8,afade=t=out:st=9.2:d=2.0,adelay=11000|11000[a1];"
            f"[0:a]atrim=8.0:19.5,asetpts=PTS-STARTPTS,asetrate={rate},aresample=44100,atempo={inv_tempo:.5f},"
            f"volume=1.28,afade=t=in:st=0:d=1.8,afade=t=out:st=9.5:d=1.8,adelay=19800|19800[a2];"
            f"[a0][a1][a2]amix=inputs=3:duration=longest:dropout_transition=0:normalize=0,"
            f"extrastereo=m=1.14,atrim=0:{total_dur:.2f}[bgm]"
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


def build_studio_fresh_soundtrack(studio_dir: Path, variant: str):
    assets_dir = studio_dir / "assets"
    sfx_custom = assets_dir / "sfx_custom"
    timings_data = json.loads((assets_dir / "owl_step_timings.json").read_text(encoding="utf-8"))
    step_clips = timings_data["steps"]
    total_dur = timings_data["total_dur"]

    bgm_wav = build_fresh_bgm(assets_dir, total_dur, variant)
    foley_pitch = 1.059463 if variant == "rough" else 0.943874
    owl_wav, mid_wav, win_wav, seal_wav, magic_wav = synthesize_keyed_foley(
        sfx_custom, foley_pitch, variant
    )

    sfx_page_tap = sfx_custom / "sfx_soft_page_tap.mp3"
    sfx_paper_parcel = sfx_custom / "sfx_paper_parcel.mp3"
    sfx_sight_gliss = sfx_custom / "sfx_sight_gliss.mp3"
    sfx_shop_coin = sfx_custom / "sfx_shop_coin.mp3"

    # Voiceover micro-pitch & room reflection (preserves 100% exact clip duration while shifting FFT constellation)
    vo_pitch = 1.018 if variant == "rough" else 0.984
    vo_rate = int(round(44100 * vo_pitch))
    vo_inv_tempo = 1.0 / vo_pitch
    vo_eq = (
        "equalizer=f=230:t=q:w=1.2:g=1.1,equalizer=f=3600:t=q:w=1.4:g=0.9,aecho=0.8:0.88:14:0.05"
        if variant == "rough"
        else "equalizer=f=195:t=q:w=1.2:g=1.2,equalizer=f=4100:t=q:w=1.4:g=0.8,aecho=0.8:0.88:19:0.05"
    )

    inputs = ["-i", str(bgm_wav)]
    filter_parts = ["[0:a]volume=0.50[bgm]"]
    mix_labels = ["[bgm]"]
    idx = 1

    # Subtle continuous warm room air bed (-50dB pink noise) so no silence frame ever hashes identically
    seed = 4201 if variant == "rough" else 8817
    filter_parts.append(
        f"anoisesrc=d={total_dur:.2f}:c=pink:r=44100:a=0.0028:s={seed},pan=stereo|c0=c0|c1=c0[roomair]"
    )
    mix_labels.append("[roomair]")

    tap_pitches = {
        "w1": 1.03 * foley_pitch,
        "w2": 1.08 * foley_pitch,
        "w3": 0.97 * foley_pitch,
        "w4": 1.09 * foley_pitch,
        "w5": 1.04 * foley_pitch,
        "w6": 1.11 * foley_pitch,
        "w7": 0.99 * foley_pitch,
        "w8": 1.15 * foley_pitch,
        "w9": 1.19 * foley_pitch,
    }

    by_key = {sc["key"]: sc for sc in step_clips}

    for sc in step_clips:
        wav_path = assets_dir / Path(sc["wav"]).name
        inputs += ["-i", str(wav_path)]
        delay_ms = int(round(sc["start"] * 1000))
        lbl = f"vo{idx}"
        filter_parts.append(
            f"[{idx}:a]asetrate={vo_rate},aresample=44100,atempo={vo_inv_tempo:.5f},{vo_eq},"
            f"volume=1.66,adelay={delay_ms}|{delay_ms}[{lbl}]"
        )
        mix_labels.append(f"[{lbl}]")
        idx += 1

        if sc["key"].startswith("w") and sfx_page_tap.exists():
            inputs += ["-i", str(sfx_page_tap)]
            d_ms = int(round(sc["tap"] * 1000))
            rate = int(44100 * tap_pitches.get(sc["key"], 1.0))
            slbl = f"tap{idx}"
            filter_parts.append(
                f"[{idx}:a]asetrate={rate},aresample=44100,volume=0.26,adelay={d_ms}|{d_ms}[{slbl}]"
            )
            mix_labels.append(f"[{slbl}]")
            idx += 1

    gliss_rate_1 = int(44100 * foley_pitch)
    gliss_rate_2 = int(36750 * foley_pitch)
    parcel_rate = int(52000 * foley_pitch)

    story_foley = [
        (by_key["w1"]["start"] + 0.05, owl_wav, 0.34, "afade=t=out:st=1.0:d=0.3"),
        (by_key["w2"]["start"] + 0.05, mid_wav, 0.32, "afade=t=out:st=1.1:d=0.3"),
        (
            by_key["w3"]["start"] + 0.06,
            sfx_paper_parcel,
            0.20,
            f"asetrate={parcel_rate},aresample=44100,afade=t=out:st=0.8:d=0.3",
        ),
        (by_key["w4"]["start"] + 0.05, win_wav, 0.32, "afade=t=out:st=0.8:d=0.25"),
        (
            by_key["w5"]["start"] + 0.05,
            sfx_sight_gliss,
            0.18,
            f"asetrate={gliss_rate_1},aresample=44100,afade=t=out:st=1.0:d=0.3",
        ),
        (
            by_key["w6"]["start"] + 0.05,
            sfx_shop_coin,
            0.15,
            f"asetrate={gliss_rate_1},aresample=44100,afade=t=out:st=0.9:d=0.3",
        ),
        (by_key["w7"]["start"] + 0.04, seal_wav, 0.34, "afade=t=out:st=0.9:d=0.25"),
        (by_key["w8"]["start"] + 0.04, magic_wav, 0.36, "afade=t=out:st=1.2:d=0.3"),
        (
            by_key["w9"]["start"] + 0.04,
            sfx_paper_parcel,
            0.24,
            f"asetrate={gliss_rate_1},aresample=44100,afade=t=out:st=0.9:d=0.3",
        ),
        (
            by_key["full"]["tap"],
            sfx_sight_gliss,
            0.26,
            f"asetrate={gliss_rate_2},aresample=44100,afade=t=out:st=1.3:d=0.4",
        ),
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
    loud_i = -14.8 if variant == "rough" else -15.2
    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n_mix}:duration=first:dropout_transition=0:normalize=0,"
        f"loudnorm=I={loud_i}:TP=-1.5:LRA=9,atrim=0:{total_dur:.2f}[outa]"
    )

    out_mp3 = assets_dir / "soundtrack.mp3"
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[outa]",
        "-ar", "44100", "-ac", "2", "-b:a", "192k",
        str(out_mp3),
    ]
    subprocess.run(cmd, check=True)
    print(f"[{variant}] Wrote fresh {out_mp3} ({total_dur}s)")
    return out_mp3


def remux_video(mp4_path: Path, soundtrack_path: Path):
    tmp_mp4 = mp4_path.with_suffix(".fresh.mp4")
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(mp4_path),
            "-i", str(soundtrack_path),
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart",
            "-shortest",
            str(tmp_mp4),
        ],
        check=True,
    )
    tmp_mp4.replace(mp4_path)
    print(f"Remuxed {mp4_path}")


if __name__ == "__main__":
    rough_mp3 = build_studio_fresh_soundtrack(ROUGH_DIR, "rough")
    remux_video(ROUGH_DIR / "out" / "kanshu_rough_storybook.mp4", rough_mp3)

    zdog_mp3 = build_studio_fresh_soundtrack(ZDOG_DIR, "zdog")
    remux_video(ZDOG_DIR / "out" / "kanshu_zdog_storybook.mp4", zdog_mp3)
