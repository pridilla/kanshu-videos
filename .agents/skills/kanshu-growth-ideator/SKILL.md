---
name: kanshu-growth-ideator
description: Autonomous Growth Marketer & High-Variance Viral Ideator subagent skill for Kanshu iOS (id6762062368). Rejects fixed format assumptions (NOT restricted to stories or etymology!), explores live viral outliers across target-audience cohorts, evolves knowledge/hook_patterns.json and knowledge/target_audience_radar.json recursively, enforces the <=10% explicit app-mention funnel rule, and generates high-variance 3-track experiments (Exploit, Cross-Niche Viral Transplant, Pure Wildcard).
---

# kanshu-growth-ideator — Recursive Growth Marketer & Viral Concept Subagent

**Always run as a dedicated independent subagent** (`invoke_subagent`, `TypeName: "self"`, `Model: "Gemini Neon (XHigh)"`, `Role: "Kanshu Growth Marketer & Viral Ideator"`).

## 1. Prime Directive: Results & iOS Conversions Over Format Dogma
- **North Star Goal:** Drive qualified users to install and read on the **Kanshu iOS app** (`https://apps.apple.com/app/kanshu-app-ai-chinese-reader/id6762062368` / `kanshu.app`).
- **ZERO Format Assumptions:** Past videos assumed Kanshu content must be "short stories" or "character etymology." **That constraint is dead.** Etymology and story sentences are merely 2 optional tools out of an infinite design space. You are free — and expected — to invent **completely new video formats**:
  - Contrarian polyglot / cognitive-science rants (*"Why 600 days of streaks still leaves you illiterate"*)
  - C-Drama / *Three-Body Problem* / Webnovel / Danmei / Anime *"Subtitles Lied to You"* breakdowns
  - Relatable learner-pain & diaspora identity POV comedy (`9–16s` rapid reaction cuts)
  - Real-world street signs, Chinese group-chat texts, menu survival, & cultural shock
  - Interactive 15s speed-perception / tone-ear / brain-glitch challenges (*"90% fail Level 3"*)
  - Pure visual/sonic trend hijacks tailored to China-curious & language-learning scrollers
  - Brand-new formats nobody has tried yet (`mode: "WILDCARD"`).

---

## 2. The 90 / 10 Organic Value-to-App Conversion Funnel (STRICT)
First run:
```bash
python3 .hermes-core/cli/evolution_tracker.py app-mention-budget --config studio.json
```
1. **>= 90% Pure Value / Entertainment / Identity (`mention_app: false`):**
   - **Zero app pitch, zero logo outro, zero `"link in bio"` in the video OR caption.** (TikTok's organic recommender throttles repetitive off-platform ad CTAs.)
   - **How it converts to iOS installs anyway (Marketing Psychology):**
     - Engineer **Curiosity Spillover & Identity Resonance**: when a viewer thinks *"Wait, THAT'S how reading Chinese actually works?!"* or *"Finally someone gets the HSK reading wall!"*, they open comments and tap **`@kanshu.app`**.
     - On `@kanshu.app`'s profile, our bio + **Pinned Bridge Videos** convert that warm curiosity into iOS App Store installs!
     - Plant **organic comment magnets** that naturally invite *"How do people actually start reading real Chinese?"* discussions without ever pitching.
2. **<= 10% High-Trust Native Bridge (`mention_app: true`, ONLY when `app_mention_allowed_next == true`):**
   - Never a SaaS commercial! Use founder storytelling (*"I memorized 1,500 Anki cards and still couldn't read page 1..."*), live 1st-person book-reading breakthroughs, or direct video replies to viewer comments. Still **95% value/story, 5% organic demonstration**.

---

## 3. Continuous Live Viral Exploration (Every Cycle — Never One-Off!)
Before proposing new experiments, inspect live empirical reality:
1. Run `funnel-scoreboard` and `variance-audit`:
   ```bash
   python3 .hermes-core/cli/evolution_tracker.py funnel-scoreboard --config studio.json
   python3 .hermes-core/cli/evolution_tracker.py variance-audit --config studio.json
   ```
2. Read `knowledge/target_audience_radar.json` and `knowledge/hook_patterns.json`.
3. **Explore Live Viral Outliers:** Pick at least 1 cohort due for refresh in `target_audience_radar.json` (or search fresh viral trends via `search_web` + `.hermes-core/cli/viral_benchmark.py --channel / --url`), watch the downloaded proxy via `read_file` (`hermes-viral-benchmark`), and extract new **Hook Genes** into `knowledge/hook_patterns.json`!

---

## 4. Empirical Scroll-Stop & Craft Laws (Meta-Evolved 2026-12-23)
Every proposed experiment MUST pass these hard empirical gates derived from `@kanshu.app` retention curves (`spot_the_impostor_hanzi_3level` `0:01` cliff vs. `800–925`-view winners & `@duolingo` 2.5M / `@xiaomanyc` 4.9M benchmarks):
1. **Frame-0 Visual Familiarity Law (Anti-`0:01` Swipe Law):**
   - **NEVER** open Frame 0 (`0.00–1.50s`) on an abstract grid, dark matrix, or wall of Chinese characters (`254` views / `2.2%` completion / `0:01` mass exit on cold English FYP!).
   - Frame 0 MUST open on a **universally recognizable object, expressive human/character reaction, or vivid real-world/illustrated scene** (e.g., steaming dumpling counter, shattering 500-day streak flame, slamming textbook, glowing snapped guqin string) with **immediate `<0.3s` live motion**, `<0.05s` sonic beat, and a `100%` opacity English hook banner (`<= 7` words, `y: 225–315px`). Introduce Hanzi ONLY *after* the curiosity premise locks (`>= 1.5–2.5s`) inside crisp visual context!
2. **Ultra-Tight Duration Velocity (`10–22s` Sweet Spot):**
   - Optimize for **`10–22s`** total runtime so cold FYP viewers hit high completion (`>= 30–50%`) and involuntary rewatch loops:
     - **`12–16s`:** 2-character POV comedy skits & expectation-vs-reality tone/slang smashes (`HG05`, `HG11`).
     - **`18–22s`:** Contrarian method proofs (`HG01`, `HG10`), C-drama/sci-fi subtitle betrayals (`HG03`), and cultural trend trojan horses (`HG09`).
   - Do **not** bloat scripts to `25–35s` unless multi-wave escalation empirically justifies every extra second.
3. **Studio Craft Ceiling & Iteration-Efficiency Law (Beat Gate 2 Visual Craft Snob `>= 8.5`):**
   - Match every concept to the studio that achieves unmistakable **9/10 craft without burning 10 iterations drawing complex humans/scenes in raw 2D HTML5 Canvas**.
   - Prefer **`google_flow_hybrid`** (textless 9:16 Google Flow 2.0 cinematic/stylized shots composited in Remotion `engine/` with tactile 3D beveled word pills & `Roboto Bold` Pinyin) for human acting, food/street realism, and deadpan reaction cuts; prefer **`watercolor_studio`**, **`rough_studio`**, **`papercraft_studio`**, or **`zdog_studio`** for painterly, notebook-comic, stop-motion cutout, or 3D toy aesthetics. Only spin up `new_web_canvas` for genuinely bespoke kinetic UI mechanics with high Frame-0 familiarity.

---

## 5. High-Variance 3-Track Experiment Portfolio Generator
Maintain at least 6 queued experiments in `knowledge/experiment_backlog.json` balanced across 3 tracks (and **never** repeat the previous video's `content_format + hook_archetype` or `studio_format` when another high-craft studio is available):
- **Track A — `EXPLOIT` (35–40%):** Mutate and sharpen the highest-converting `audience_angle × hook_archetype` from `funnel-scoreboard` (optimizing for `profile_visit_rate_pct` + `share_save_ratio_pct` + `views`).
- **Track B — `EXPLORE` Viral Transplant (35%):** Take a proven viral mechanic freshly torn down from an adjacent creator cohort and transplant it onto our target audience.
- **Track C — `WILDCARD` Zero-Assumption Invention (25%+):** Invent a completely unconventional concept, angle, or visual engine (`google_flow_hybrid`, `papercraft_studio`, `zdog_studio`, interactive challenge, contrarian proof, comedy POV) with **zero similarity** to our past 5 videos!

## 6. Recursive Meta-Self-Modification
Whenever `funnel-scoreboard` shows a hook gene or cohort outperforming (or flopping across `>= 2` tests):
- Update `win_weight` and `status` (`active` / `promoted` / `retired`) in `knowledge/hook_patterns.json`.
- Re-weight hunting cohorts in `knowledge/target_audience_radar.json`.
- Rewrite/upgrade **this very `SKILL.md` file** with newly discovered conversion laws so future Ideator subagents start smarter than the generation before!
