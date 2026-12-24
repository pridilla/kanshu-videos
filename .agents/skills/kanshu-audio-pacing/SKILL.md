---
name: kanshu-audio-pacing
description: Synthesizes, masters, and word-aligns bilingual English + Mandarin voiceovers for @kanshu.app using ElevenLabs eleven_v3 (strictly preserving Mandarin 4-tone contours), Scribe v3 word timestamps, bespoke ElevenLabs music beds, and tactile beat-synced foley SFX. Logs audio_experiment metadata for Outer-Loop optimization.
---

# kanshu-audio-pacing — Bilingual Mandarin Tone Fidelity & Tactile Sonic Design

Mandarin learning videos live or die on **tone accuracy, crisp Variable Micro-Pacing, and tactile sound design**.

## Companion Shared Skills (Loaded from `.hermes-core`)
- `elevenlabs-text-to-speech`, `elevenlabs-speech-to-text` (`scribe_v3`), `elevenlabs-sound-effects`, `elevenlabs-music`.

## 1. Strict Mandarin TTS & Acoustic F0 Rules (`ELEVENLABS_API_KEY` from `~/.env`)
- **MANDATORY Model:** **`eleven_v3`** (strictly preserves Mandarin 4-tone contours). **NEVER** use `eleven_multilingual_v2` or anglicized British voices (e.g., `George` flattened `知己` into `"juh-jee"`). Use bilingual-verified voices (`tnSpp4vdxKPjI9w0GnoV`, etc.).
- **Zero Screaming/Whisper Tone Collapse:** Never wrap target Mandarin words inside English `[excited]`/`!` shouts or breathy stage whispers — shouting inflates F0 and flattens Tone 3 dips (e.g., `快跑` stuck at 500 Hz instead of dipping to `~210 Hz`), and whispering strips F0 completely. Synthesize critical Mandarin words in clean, voiced, neutral-resonant takes (`stability: 0.58–0.64`, `style: 0.10–0.20`, period punctuation `"快跑。"`) and **run an automated F0 pitch-contour check** (Tone 2 rise, Tone 3 low `21/214` dip, Tone 4 sharp `51` fall) + verify `scribe_v3` transcribes the exact Chinese characters before mixing!
- **Variable Micro-Pacing Rule:**
  - **English hook & transitions:** Crisp, energetic `168–185 WPM` (pre-speech silence trimmed to `<= 0.04s`).
  - **Target Mandarin words:** Clear, resonant `135–150 WPM` with deeper BGM ducking (`~0.32×`) during the `0.6–0.8s` Mandarin window and a clean `0.20s` landing cushion afterward so learners hear every tone contour cleanly.

## 2. Deliberate Sonic Experimentation & Scene-Matched Multi-Act Scoring (`audio_experiment`)
Do not recycle the exact same voice + lo-fi loop blindly, and **never** loop cheerful pop/marimba BGM under dark thriller, tragedy, or countdown scenes. Match BGM energy to every act (e.g., dark sub-bass thriller pulse → triumph release → thriller snap-back), and log `audio_experiment` (`voice_name`, `model_id`, `voice_settings`, `music_archetype`, `sfx_palette`):
- **Voice Personas to Test:**
  - *High-Energy Bilingual Storyteller (`tnSpp4vdxKPjI9w0GnoV`):* `stability: 0.44`, crisp attack + verified Mandarin 4-tone accuracy.
  - *Expressive Character Dialogue:* `stability: 0.30–0.38`, theatrical inflection for short comedy skits (with standalone clean Mandarin tone takes if shouting/whispering).
- **Bespoke Instrumental Music Beds (`elevenlabs-music`, `music_v2_5`, zero vocals!):**
  - Loop a compressed dense bar of BGM (`acompressor` + `loudnorm`) so energy never collapses into `-30/-45 dB` holes.
- **Tactile Foley (`elevenlabs-sound-effects`, `eleven_text_to_sound_v3`):**
  - Frame `0.00s` hook transient within `60ms`, plus scene-accurate accents (laser lock, heartbeat during silent self-read beats, countdown beeps, brush swoosh).

## 3. Mastering, Zero Tail-Truncation & Word-Level Alignment (`scribe_v3`)
1. Master voiceover to **`-13 to -14 LUFS` (`TP=-1.0`)**, mix BGM `-15 to -18 dB` beneath VO (carving `1.8–2.5 kHz` gently so Mandarin sibilants `x / q / j / zh / ch / sh` cut cleanly), and **RMS-audit every `0.5s` window (`>= -22.0 dB`, zero dead-air holes)**.
2. **Zero Tail-Truncation & Crisp Hard-Cut:** NEVER apply aggressive `areverse,silenceremove` (`-45dB`) to the final beat (it clips soft ending words like `"below!"`). Use `-56dB` with `0.06–0.10s` tail breath, verify the final word's `end` timestamp in `scribe_v3` is `< total_dur - 0.10s`, and hard-cut cleanly `0.10–0.15s` after the final syllable (with only a `0.03–0.04s` micro-fade, never a `0.45s` soft fade-out).
3. Run ElevenLabs `scribe_v3` (`timestamps_granularity="word"`) on the **final post-trimmed VO** so every visual beat and caption snaps to the exact millisecond.
