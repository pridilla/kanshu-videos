---
name: kanshu-audio-pacing
description: Synthesizes, masters, and word-aligns bilingual English + Mandarin voiceovers for @kanshu.app using ElevenLabs eleven_v3 (strictly preserving Mandarin 4-tone contours), Scribe v3 word timestamps, bespoke ElevenLabs music beds, and tactile beat-synced foley SFX. Logs audio_experiment metadata for Outer-Loop optimization.
---

# kanshu-audio-pacing — Bilingual Mandarin Tone Fidelity & Tactile Sonic Design

Mandarin learning videos live or die on **tone accuracy, crisp Variable Micro-Pacing, and tactile sound design**.

## Companion Shared Skills (Loaded from `.hermes-core`)
- `elevenlabs-text-to-speech`, `elevenlabs-speech-to-text` (`scribe_v3`), `elevenlabs-sound-effects`, `elevenlabs-music`.

## 1. Strict Mandarin TTS Rules (`ELEVENLABS_API_KEY` from `~/.env`)
- **MANDATORY Model:** **`eleven_v3`** (or `eleven_v4` only after verifying exact 4-tone pitch contours on every target Hanzi). **NEVER** use `eleven_multilingual_v2` — it flattens Mandarin 3rd/4th tones!
- **Inline Character + Pinyin Guide:** Format mixed English/Mandarin scripts with `汉字 (pīnyīn)` syntax or clean single-pass bilingual phrasing, and verify every Mandarin word audibly in Gate 1.
- **Variable Micro-Pacing Rule:**
  - **English hook & transitions:** Crisp, energetic `168–185 WPM` (zero dead air, pre-speech silence trimmed to `<= 0.06s`).
  - **Target Mandarin words/sentences:** Clear, resonant `135–150 WPM` with a `0.12–0.18s` micro-cushion so learners hear every tone contour cleanly!

## 2. Deliberate Sonic Experimentation (`audio_experiment` in `episode_manifest.json`)
Do not recycle the exact same voice + lo-fi loop blindly. Rotate and log `audio_experiment` (`voice_name`, `model_id`, `voice_settings`, `music_archetype`, `sfx_palette`):
- **Voice Personas to Test:**
  - *Warm Storybook Guide (`George` / `Sarah`):* `stability: 0.45–0.55`, cozy, clear tone articulation — ideal for `watercolor_studio` & `zdog_studio` book read-alongs.
  - *High-Energy Visual Decoder:* `stability: 0.35–0.45`, bright attack, punchy contrast — ideal for `remotion_decode` 25s sentence challenges & `papercraft_studio`.
  - *Expressive Character Dialogue:* `stability: 0.28–0.36`, theatrical inflection — ideal for `rough_studio` two-character comedy skits.
- **Bespoke Instrumental Music Beds (`elevenlabs-music`, `music_v2_5`, zero vocals!):**
  - *Pentatonic Lo-Fi Beat (72–82 BPM):* Crisp boom-bap snare + warm Guzheng/Pipa plucks (cached in `content/audio_library/`).
  - *Whimsical Storybook Celesta & Pizzicato:* Magical, tactile pulse for *Harry Potter* / folklore sentences.
  - *Decode Challenge Ticking Marimba:* Subtle rhythmic momentum during `"Can you read this sentence?"` countdowns, with a **clean `-18 dB` beat-drop** right before the final full-sentence reveal!
- **Tactile Foley (`elevenlabs-sound-effects`, `eleven_text_to_sound_v3`):**
  - Frame `0.00s` hook transient (soft paper snap / brush whoosh / woodblock pop within `60ms`).
  - Medium-matched micro-foley (`-16 to -20 dB`): wet watercolor brush bloom (`watercolor_studio`), charcoal pencil scratch (`rough_studio`), soft wooden toy click (`zdog_studio`), paper scissors rustle (`papercraft_studio`), ink calligraphy swoosh (`remotion_decode`).

## 3. Mastering & Word-Level Alignment (`scribe_v3`)
1. Master voiceover to **`-14 LUFS` (`TP=-1.0`)**, trim leading silence (`start_threshold=-52dB:start_silence=0.03`), and mix BGM **`-17 to -20 dB`** beneath VO (carving `1.4–2.5 kHz` gently so Mandarin sibilants `x / q / j / zh / ch / sh` cut cleanly through phone speakers).
2. Run ElevenLabs `scribe_v3` (`timestamps_granularity="word"`, `language_code="en"`, `secondary_language_codes=["zh"]`) on the **final post-trimmed VO** so visual beat reveals and lower-third reading highlights sync to the exact millisecond!
