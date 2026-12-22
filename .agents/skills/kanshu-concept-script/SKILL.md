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
- Frame 0 (`100%` opacity, `top: 215–255px`): Instant visual + `<= 6`-word punchy anchor so cold English-speaking feeds never swipe out of foreign-language confusion.
- Zero throat-clearing, zero greetings, zero classroom preamble.

## Step 3: Format-Adaptive Arc (`7s` to `38s` — Match Length to Concept!)
- **Ultra-Short Comedy / POV / Sound Test (`8–15s`):** Setup (`0–2s`) → Escalation / Smash Reaction (`2–10s`) → Twist / Comment Bait Loop (`10–13s`).
- **Interactive Game / 3-Level Challenge (`16–25s`):** Ego Bet (`0–2s`) → Level 1 Easy (`2–8s`) → Level 2 Twist (`8–15s`) → Level 3 Boss + Spoken Comment Score Check (`15–23s`).
- **Cultural / Fandom / Polyglot Contrarian / Reading Unlock (`22–34s`):** Bold Claim/Betrayal (`0–2.5s`) → Receipts / Visual Proof (`2.5–20s`) → Mind-Shift Payoff + Polarizing Spoken Question (`20–30s`).
- *(Whenever Chinese Hanzi or Pinyin DO appear on screen or in speech, verify 100% accurate simplified characters, Unicode Pinyin tone diacritics `ā á ǎ à`, and `eleven_v3` tone pronunciation.)*

## Step 4: Required Outputs in `content/<episode_id>/`
1. `episode_manifest.json`:
   - `episode_id`, `mode` (`EXPLOIT` | `EXPLORE` | `WILDCARD`), `hypothesis_id`, `audience_angle`, `content_format`, `hook_archetype`, `hook_gene_id`, `studio_format`, **`mention_app` (`true` | `false`)**, `target_duration_sec`, `hook_candidates_considered[]`, `full_vo_script`, `audio_experiment`, and `beats[]`.
2. `caption.txt`:
   - High-curiosity 1st line + save-worthy value or polarizing discussion question + 5–7 niche-targeted hashtags. (**Zero `"link in bio"` or app pitch when `mention_app == false`!**)
