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

## 5. Live Competitor Teardowns Log (Dec 2026)

- **[20261222_duolingo_7719551936734694670.md](./competitor_teardowns/20261222_duolingo_7719551936734694670.md)** (`@duolingo` / `@leah`, **2.5M views**, `428.6k` likes, `9.05s`, promoted as **`gold_benchmark_proxy.mp4`**):
  - `0.00s` rhythmic vocal hook (`<0.04s` silence) + tactile 3D-beveled word-bank tiles (`[I] [want] [a] / [hamburger]`, `y: 325–625px`).
  - Visual state swap every **`0.70–1.35s`** (pose-to-pose eye/mouth expressions + `50–75%` alpha "thought-ghost" overlays).
  - Drops to **`0` text zones** during reverse-shot reaction comedy (`3.85–6.65s`), then loops cleanly on a cheeky `"And soda"` beat.
- **[20261222_xiaomanyc_7540122679504882958.md](./competitor_teardowns/20261222_xiaomanyc_7540122679504882958.md)** (`@xiaomanyc`, **4.9M views**, `356.8k` likes, `68.13s`):
  - High-contrast curiosity banner holds `0.0–3.55s` while keeping the first `7.1s` in **100% English** before dropping Mandarin (`红茶还是绿茶？`), eliminating the Foreign-Content Swipe.
  - Banner dissolves after `3.55s`, leaving **strictly 1 gaze-locked lower-third reading pill** (`y: 1020–1380px`, `bottom >= 540px`).
  - Hard-cuts at peak reaction payoff with **`0.0s` outro**.
