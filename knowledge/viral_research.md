# Viral Short-Form Mandarin & Language-Learning Research Playbook (`@kanshu.app`)

> Living empirical knowledge base for Kanshu (`kanshu.app`), consolidating Kanshu's retention, hook, color, sound-design, and Chicu drop-off studies alongside live multimodal competitor teardowns from `.hermes-core/cli/viral_benchmark.py`.

---

## 1. Platform Thresholds & The 3-Second Retention Wall

Short-form seed cohorts (`200–500` cold viewers) gate further distribution on four core signals:

| Metric | Danger Zone (Stalls <250 Views) | Competitive Baseline | Viral Expansion Tier |
| :--- | :--- | :--- | :--- |
| **3-Second Hold Rate** | `< 45%` | `50% – 58%` | **`>= 65% – 75%+`** |
| **Completion Rate (20–32s)** | `< 25%` | `35% – 48%` | **`>= 58% – 75%+`** |
| **Save + Share Ratio** | `< 0.5%` | `1.2% – 2.5%` | **`>= 3.5%+`** |
| **Comment Rate** | `< 0.2%` | `0.5% – 1.2%` | **`>= 1.5%+`** |

---

## 2. Empirical Kanshu Post-Mortem: The 3 Language-Video Killers & Proven Fixes

### Killer 1: The "Foreign-Content Immediate Swipe" (`-73%` by 2.0s)
- **Empirical Evidence (Chicu Case):** `100% (0.0s) → 62% (1.0s) → 27% (2.0s) → 11% (7.0s)`. English-speaking TikTok users hearing rapid Mandarin at `0.0s` without an instant English premise assume the video isn't for them and swipe reflexively.
- **Fix:** Anchor **Frame 0 (`100%` opacity)** with a bold `<= 6`-word **English Curiosity Banner** at `top: 215–255px` (e.g., `"OWL IN CHINESE = CAT-HEADED EAGLE 🐱🦅"`) + immediate English cognitive-dissonance opener or visual decode challenge.

### Killer 2: "Classroom Lecture" Phrasing
- **Trap:** Rhetorical school questions (*"Why does the character 开始 contain a gate?"*) trigger passive homework fatigue.
- **Fix:** Open with **bizarre literal juxtaposition** or **an ego-challenging decode bet** (*"Bet you can read this 7-character Chinese sentence in 25 seconds — zero memorization"*).

### Killer 3: Subtitle Gaze Friction & Bloated Promo Outros
- **Trap:** Top-edge captions (`y: 70px`) collide with TikTok's *Following / For You* header; 7-second static app-store billboards at the end cause massive late-video swipe-away.
- **Fix:** Lock the **Hanzi + Pinyin + English reading strip** in the lower-third natural gaze zone (`y: 1080–1420px`, safely above `bottom: 440px`), and showcase Kanshu's word-by-word reading magic *natively inside the story animation* rather than tacking on a dead ad outro.

---

## 3. Bilingual Audio & Tactile Sound Engineering
- **Variable Micro-Pacing:** Fast English context (`170–185 WPM`, zero dead air, first syllable `<= 0.06s`) + crystal-clear Mandarin target words (`135–150 WPM`) synthesized strictly with **`eleven_v3`** (never `eleven_multilingual_v2`).
- **Mixing Standard:** VO at `-14 LUFS`, pure instrumental BGM (`70–85 BPM` pentatonic lo-fi, celesta pizzicato, or marimba pulse — **zero vocal chops**) ducked `-17 to -20 dB` below VO, plus medium-matched tactile foley (brush bloom, charcoal scratch, wood click, paper cut) on every word reveal.

---

## 4. Mobile Safe Zone (`1080×1920`) & Typography Law
- **Guaranteed Unobstructed Canvas:** `top >= 210px`, `bottom >= 440px`, `left >= 84px`, `right >= 168px` (`828px` safe width).
- **Zero-Jitter Highlighting:** Constant font weight & size on active words (electric yellow/coral wash highlight; never `scale(1.15)` layout jumps), and `Roboto Bold` / `Inter Bold` for flawless Unicode Pinyin tone diacritics (`ā á ǎ à ǚ`).

---

## 5. Live Competitor Teardowns Log
*(Populated automatically via `.hermes-core/cli/viral_benchmark.py` + `hermes-viral-benchmark` into `knowledge/competitor_teardowns/`.)*
