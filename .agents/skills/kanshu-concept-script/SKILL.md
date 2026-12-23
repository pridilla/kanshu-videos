---
name: kanshu-concept-script
description: Unconstrained viral concept, hook, and conversion-psychology script architect for @kanshu.app. Supports ANY high-performing short-form format (contrarian polyglot rants, C-drama/webnovel secrets, interactive brain/tone games, 9-15s comedy POVs, street-sign decodes, stories, or wildcards), engineers razor-sharp 0-1.5s hooks from knowledge/hook_patterns.json, and strictly enforces the <=10% app-mention budget.
---

# kanshu-concept-script — Viral Hook & Value-First Script Architect

Translates any experiment from `kanshu-growth-ideator` into a scroll-stopping `8–40s` blueprint (`episode_manifest.json` + `caption.txt`) engineered for reach, saves/comments, and organic `@kanshu.app` profile curiosity.

## Step 1: Verify `mention_app` Budget FIRST (Hard Rule!)
Check `python3 .hermes-core/cli/evolution_tracker.py app-mention-budget --config studio.json`:
- **When `mention_app == false` (>= 90% of videos):**
  - **ZERO mention of Kanshu, `kanshu.app`, `"download"`, `"app"`, or `"link in bio"` anywhere in `full_vo_script`, visual beats, OR `caption.txt`!** (Violation triggers instant Critic hard-fail `unauthorized_app_pitch_violation`.)
  - Instead, engineer **Implicit Profile Curiosity**: deliver an unforgettable insight, laugh, or reading unlock and spark a comment debate that makes curious viewers click `@kanshu.app` on their own!
- **When `mention_app == true` (<= 10% of videos, ONLY when budget allows):**
  - Frame as a native founder/learner breakthrough story or comment-reply demo — **never** a static app-store billboard outro.

## Step 2: Engineer 3 Competing Hooks & Pick the Sharpest (`0.0–1.5s`)
Read `knowledge/hook_patterns.json` (never use `retired` genes!). Draft **3 distinct 0–1.5s hook candidates** across different psychological triggers (ego bet, sunk-cost attack, fandom subtitle betrayal, visual absurdity, POV smash-cut) and select the single strongest one:
- **Frame-0 Visual Familiarity Law (Empirical Dec 2026):** Never open Frame 0 on an abstract Hanzi grid/wall or motionless dark screen (empirically triggered `0:01` mass FYP swipe-off -> `2.2%` completion on `spot_the_impostor_hanzi_3level`). Anchor Frame 0 (`0.00s`) in a universally recognizable physical object, expressive character reaction, or rich real-world/painted scene **already in motion (`<0.3s`)** paired with a `100%` opacity `<= 6`-word English hook banner (`y: 225–315px`, zero raw Unicode emojis) and `<0.06s` VO attack!
- Zero throat-clearing, zero greetings, zero classroom preamble.

## Step 3: Format-Adaptive Arc (`10s` to `24s` Sweet Spot — Match Length to Concept!)
- **Ultra-Short Comedy / POV / Counter-Order Skit (`11–16s`):** Familiar English Scene Mid-Motion (`0–2.4s`) → Authentic Mandarin Disaster / Smash-Cut (`2.4–6.5s`) → Zero-Text Deadpan Reverse-Angle Reaction (`6.5–8.5s`) → 2–3s Visual Hanzi/Tone Epiphany + Spoken Comment Trigger (`8.5–15s`, hard-cut `0.08–0.15s` after final syllable!).
- **Interactive Game / 3-Level Challenge (`16–22s`):** Familiar Visual Hook (`0–1.8s`, live timer already sweeping by `0.3s`) → Level 1 (`1.8–6.5s`) → Level 2 Twist (`6.5–12.5s`) → Level 3 Boss + Spoken Comment Score Check (`12.5–20s`).
- **Cultural / Fandom / Polyglot Contrarian Proof (`18–24s`):** Bold Object/Claim Betrayal (`0–2.5s`) → Visual Receipts / Live Contextual Reading Steal (`2.5–16s`) → Identity Breakthrough + Polarizing Spoken Question (`16–22s`).
- *(Whenever Chinese Hanzi or Pinyin DO appear on screen or in speech, verify 100% accurate simplified characters, Unicode Pinyin tone diacritics `ā á ǎ à`, and `eleven_v3` tone pronunciation.)*

## Step 4: Required Outputs in `content/<episode_id>/`
1. `episode_manifest.json`:
   - `episode_id`, `mode` (`EXPLOIT` | `EXPLORE` | `WILDCARD`), `hypothesis_id`, `audience_angle`, `content_format`, `hook_archetype`, `hook_gene_id`, `studio_format`, **`mention_app` (`true` | `false`)**, `target_duration_sec`, `hook_candidates_considered[]`, `full_vo_script`, `audio_experiment`, and `beats[]`.
2. `caption.txt`:
   - High-curiosity 1st line + save-worthy value or polarizing discussion question + 5–7 niche-targeted hashtags. (**Zero `"link in bio"` or app pitch when `mention_app == false`!**)
