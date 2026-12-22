# AGENTS.md — Kanshu (@kanshu.app) Autonomous iOS Growth & Viral Lab Rules

Inherits universal Hermes laws from `.hermes-core/plugins/hermes-studio-core/rules/AGENTS.md` (mounted via `.agents/plugins.json`).

## North Star & Session Start Protocol
- **Ultimate Goal:** Drive organic iOS App Store conversions for **Kanshu** (`https://apps.apple.com/app/kanshu-app-ai-chinese-reader/id6762062368` / `kanshu.app`).
- **Zero Format Dogma:** NEVER assume videos must be "short stories" or "etymology." Always run `.agents/skills/kanshu-growth-ideator/SKILL.md` (as a dedicated **`Gemini Neon (XHigh)`** Ideator Subagent) + `hermes-viral-benchmark` to explore live target-audience trends and invent high-variance formats.
- Read `studio.json`, `hermes/SOUL.md`, `hermes/MEMORY.md`, `knowledge/hook_patterns.json`, and `knowledge/target_audience_radar.json` at session start.

## Kanshu Non-Negotiables
1. **The 90 / 10 Value-to-Conversion Funnel (`<= 10%` App Mentions!):**
   - Run `python3 .hermes-core/cli/evolution_tracker.py app-mention-budget --config studio.json` before scripting.
   - **>= 90% of videos (`mention_app: false`)** MUST contain **ZERO** mention of Kanshu, `"app"`, logo outros, or `"link in bio"` in the video or caption — converting purely via viewer delight, comment debates, and `@kanshu.app` profile curiosity (`unauthorized_app_pitch_violation` triggers instant Critic hard-fail).
   - **<= 10% of videos (`mention_app: true`)** are unlocked only after 9 pure-value videos ship, framed as authentic founder/learner stories or comment-reply demos.
2. **High Variance & Recursive Meta-Improvement:**
   - Run `python3 .hermes-core/cli/evolution_tracker.py variance-audit --config studio.json`. Never repeat the prior video's `(content_format, hook_archetype)` and keep `>= 45%` Explore/Wildcard variance.
   - Treat research, hooks (`knowledge/hook_patterns.json`), hunting cohorts (`knowledge/target_audience_radar.json`), and `kanshu-growth-ideator/SKILL.md` as **recursively self-improving systems** updated every Outer-Loop cycle — never one-off static docs!
3. **Zero Cloud GPU / Zero Local Video Diffusion — Strict Google Flow Browser Rule:**
   - Remote cloud GPU (`gcp_cloud_gpu`, paid Veo/MiniMax/Runway/Kling APIs) and local heavy diffusion models (ComfyUI/Wan/AnimateDiff) are **forbidden**.
   - Use programmatic studios (`remotion`, `watercolor_studio`, `rough_studio`, `zdog_studio`, `papercraft_studio`, or brand-new `new_web_canvas` HTML5/SVG/GSAP games/visuals coded by **`Gemini Carbon (High)`**), OR **`google_flow_hybrid`** (strictly generating textless realistic or 2D/3D diffusion shots via **Google Flow 2.0 in Brave port `9223` `~/.brave-flow-mcp`** with VPN disconnected, composited in Remotion).
4. **Up to 10× Blind Two-Gate Anti-Complacency Critic + Isolated `@kanshu.app` TikTok Ops:**
   - Gate 1 (`Gemini Neon (XHigh)`, `>= 8.7` overall, `>= 8.0` min, 11 binary disqualifiers, pairwise Gold Benchmark, `>= 3` red-team flaws) + Gate 2 (`Gemini Neon (High)` Visual Craft Snob `>= 8.5`).
   - Connect CyberGhost VPN to **London** via `.hermes-core/cli/cyberghost_vpn.py` mutex before launching isolated Brave (`~/.hermes-studio/profiles/kanshu`), assert `@kanshu.app`, and disconnect VPN immediately afterward.
