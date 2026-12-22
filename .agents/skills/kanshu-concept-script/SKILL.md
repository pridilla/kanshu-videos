---
name: kanshu-concept-script
description: Designs high-retention 18-34 second Mandarin Chinese visual decoding, storybook read-along, and literal-etymology TikTok scripts + structured episode_manifest.json and caption.txt files for @kanshu.app. Prevents the Foreign-Content Immediate Swipe with Frame-0 English cognitive dissonance hooks, verifies Hanzi/Pinyin tone diacritics, and embeds spoken interactive comment/decode triggers.
---

# kanshu-concept-script — Mandarin Curiosity & Visual Decoding Scriptwriter

Turns Chinese words, radicals, idioms, and famous book sentences into addictive 18–34s visual "aha!" moments for English-speaking scrollers on `@kanshu.app`.

## Step 1: Experiment Tagging & Format Fit
Every script MUST record explicit experimental metadata in `content/<episode_id>/episode_manifest.json`:
- `episode_id`, `title_en`, `studio_format` (`watercolor_studio` | `rough_studio` | `zdog_studio` | `papercraft_studio` | `remotion_decode` | `remotion_walkthrough` | `remotion_etymology` | `new_web_canvas`)
- `mode` (`"EXPLORE"` or `"EXPLOIT"`), `hypothesis_id`
- `hook_archetype`:
  1. `bizarre_literal_compound` (*"Chinese has no chill. The word for OWL is literally CAT-HEADED EAGLE."*)
  2. `instant_decode_bet` (*"Bet you can read a full 8-character Chinese sentence in 22 seconds — zero memorization."*)
  3. `famous_book_sentence` (*"Read the opening spell of Harry Potter in Chinese with me, word by word."*)
  4. `contradiction_slang` (*"Why 'slacking off at work' in Chinese is literally TOUCHING FISH."*)

## Step 2: Linguistic & Pedagogical Verification
- Verify every Hanzi character, simplified form, literal radical/morpheme origin, and exact **Unicode Pinyin tone diacritics** (`ā á ǎ à ē é ě è ī í ǐ ì ō ó ǒ ò ū ú ǔ ù ǖ ǘ ǚ ǜ`, including tone sandhi notes where helpful). Never invent fake folk etymologies when real pictographic/semantic-phonetic structure is already fascinating!

## Step 3: High-Retention Arc Blueprint (`18–34s` Target)
1. **0.0–2.0s Frame-0 Cognitive Dissonance Hook (MANDATORY):**
   - **Never** open with unexplained fast Mandarin audio (causes `-73%` 2-second drop-off!) and **never** ask a passive classroom question (*"Why does X mean Y?"*).
   - Open on Frame 0 (`100%` opacity) with a bold `<= 6`-word English banner (`top: 215–250px`) + punchy declarative voiceover + visual snap (`1.35× -> 1.0×` spring or immediate brushstroke reveal).
2. **2.0–20.0s Progressive Visual Decoding (1.5–2.8s per Beat):**
   - Reveal one building block or tapped book word per beat. Each spoken Mandarin word (`Character (pīnyīn)`) triggers an immediate physical transformation on the visual stage (`猫` cat + `头` head + `鹰` eagle → `猫头鹰` owl).
3. **20.0–27.0s Synthesis / "You Just Read Chinese!" Payoff + Spoken Comment Trigger:**
   - Sweep across the assembled sentence or compound so the viewer reads the Chinese themselves!
   - **Speak an explicit interactive challenge or A-vs-B question ALOUD** inside the video (*"Did you decode that sentence before I read it? Drop your score!"* or *"Which literal word wins: Cat-Headed Eagle or Spirit-Art Magic?"*) — never hide the comment trigger exclusively in `caption.txt`!
4. **27.0–30.0s Crisp Seamless Loop or Subtle Reading Invitation:**
   - **BANNED:** 7-second static app-store promo billboards (kills completion). Either loop seamlessly back into Frame 0 OR show the organic open-book word-tap experience natively inside the story stage itself.

## Step 4: Required Outputs in `content/<episode_id>/`
1. `episode_manifest.json`:
   - Full experiment metadata, `target_duration_sec`, `target_sentence_zh`, `target_sentence_pinyin`, `target_sentence_en`, `full_vo_script` (using `汉字 (pīnyīn)` inline syntax for `eleven_v3`), `audio_experiment`, and `beats[]` (`id`, `role`, `hanzi`, `pinyin`, `english_gloss`, `spoken_text`, `visual_action`, `sfx_cue`).
2. `caption.txt` (ready for `@kanshu.app` TikTok upload):
   - Line 1: Punchy curiosity hook.
   - Lines 2–6: Clean save-worthy character/word breakdown (`🦉 猫头鹰 (māo tóu yīng) = owl — lit. cat + head + eagle`).
   - Line 7: Interactive comment challenge + natural soft mention (`Read real stories word-by-word on kanshu.app — link in bio 📚`).
   - Final line: 6–8 targeted hashtags (`#learnchinese #mandarin #chineselanguage #hanzi #languagelearning #booktok #etymology #kanshu`).
