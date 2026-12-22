# AGENTS.md — Kanshu (@kanshu.app) Autonomous Video Studio Rules

Inherits universal Hermes laws from `.hermes-core/plugins/hermes-studio-core/rules/AGENTS.md` (mounted via `.agents/plugins.json`).

## Session Start Protocol (Mandatory)
1. Read `studio.json`, `hermes/SOUL.md`, and `hermes/MEMORY.md`.
2. Check `knowledge/experiment_backlog.json` and `analytics/published_videos.json`.

## Kanshu-Specific Non-Negotiables
1. **Zero Cloud GPU Bills & Zero Local Diffusion Models — Strict Google Flow Browser Rule:**
   - Remote cloud GPU (`gcp_cloud_gpu`, Vertex/Veo REST APIs, MiniMax H3, Runway, Kling) AND local heavy diffusion video models (local ComfyUI, Wan, AnimateDiff) are **strictly forbidden**.
   - Build programmatic animations locally via `watercolor_studio/`, `rough_studio/`, `zdog_studio/`, `papercraft_studio/`, `engine/` (Remotion), or newly authored HTML5 Canvas/SVG/GSAP studios.
   - **Whenever you need realistic/cinematic video OR diffusion-animated 2D/3D video shots (`google_flow_hybrid`)**, **STRICTLY use Google Flow 2.0 via browser (`google-flow-ui-video` on `https://flow.google.com/` over Brave port `9223` / `~/.brave-flow-mcp` with CyberGhost VPN disconnected)** to generate textless 9:16 visual clips at \$0.00 API cost, then composite crisp Hanzi, `Roboto Bold` Pinyin, Frame-0 English Curiosity Banners, and `eleven_v3` audio on top in Remotion!
2. **Animator vs. Blind Two-Gate Critic Split (Up to 10 Iterations):**
   - Delegate all animation coding and visual iterations to **`Gemini Carbon (High)`** (`invoke_subagent`).
   - Run **up to 10 Inner-Loop iterations** through `hermes-multimodal-critic`:
     - **Gate 1:** Fresh stateless **`Gemini Neon (XHigh)`** subagent (zero iteration count disclosed!) watching `review_proxy` + `contact_sheet` + `gold_benchmark_proxy` (`overall >= 8.7`, `min_pillar >= 8.0`, `0` binary disqualifiers, `>= 3` red-team flaws).
     - **Gate 2:** Fresh stateless **`Gemini Neon (High)`** Visual Craft Snob inspecting visuals ONLY without audio/script halo effect (`>= 8.5`, `0` visual defects).
   - If scores stall (`< 0.25` lift over 2 iterations), force a **bold creative/visual redesign** instead of cosmetic nudges.
3. **Mandarin & Mobile Retention Laws:**
   - **Never trigger the Foreign-Content Immediate Swipe:** Frame 0 MUST display an instant, high-contrast English curiosity hook (`top: 210–250px`) or spoken cognitive-dissonance English opener inside `0.0–1.5s`.
   - **Tone & Pinyin Accuracy:** Always synthesize Mandarin via `eleven_v3` (or `eleven_v4` when verified on Chinese tones — NEVER `eleven_multilingual_v2`, which flattens Mandarin tones) and render Unicode Pinyin tone diacritics (`ā á ǎ à`) cleanly (`Roboto Bold` / `Inter`).
   - **Safe Zone (1080×1920):** `top >= 210px`, `bottom >= 440px`, `left >= 84px`, `right >= 168px`.
4. **Isolated TikTok Ops (`@kanshu.app` + London VPN):**
   - Always connect CyberGhost VPN to **London** (`python3 .hermes-core/cli/cyberghost_vpn.py connect --config studio.json`) before launching the isolated Brave profile (`~/.hermes-studio/profiles/kanshu`) via `node .hermes-core/cli/tiktok_studio_ops.mjs`, verify `@kanshu.app`, and ALWAYS disconnect VPN immediately afterward.
