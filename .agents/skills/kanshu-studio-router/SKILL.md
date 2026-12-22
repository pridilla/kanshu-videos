---
name: kanshu-studio-router
description: Routes @kanshu.app episode_manifest.json builds to 100% local programmatic animation studios (watercolor_studio, rough_studio, zdog_studio, papercraft_studio, Remotion engine/, or brand-new HTML5 Canvas/SVG/GSAP studios) by explicitly spawning a Gemini Carbon (High) Animator Subagent. Enforces handmade visual craft, contact-sheet pre-checks, Pinyin diacritics, and strict TikTok safe zones.
---

# kanshu-studio-router — Programmatic & Google Flow Hybrid Studio Router (Gemini Carbon)

**STRICT MANDATE:** Remote cloud GPU VMs/APIs and local video-diffusion models (ComfyUI/Wan/AnimateDiff) are **strictly forbidden**. Every Kanshu video is built via **local programmatic animation studios** OR **`google_flow_hybrid`** (generating textless realistic or 2D/3D diffusion clips strictly through **Google Flow 2.0 in Brave browser** via shared `google-flow-ui-video`, then compositing crisp Hanzi/Pinyin/Audio in Remotion!).

## Mandatory Model Routing: `Gemini Carbon (High)`
Whenever creating a new animation or applying Critic iteration fixes (`1..10`), spawn or message an Animator Subagent pinned explicitly to **`Model: "Gemini Carbon (High)"`** (`TypeName: "self"`, `Role: "Kanshu Programmatic Animator"`):
- Pass `content/<episode_id>/episode_manifest.json`, word-level audio timestamps, `hermes/SOUL.md`, the studio's own `ANIMATION_GUIDE.md` / `core.js`, and (on iterations `2..10`) the Critic's exact `critical_blockers`, `red_team_flaws`, and `exact_visual_fixes`.

---

## Available Local Studios (`1080×1920` Vertical)

| `studio_format` | Directory & Engine | Signature Visual Feel & Render Command |
| :--- | :--- | :--- |
| `watercolor_studio` | `watercolor_studio/` (`p5.js` + `p5.brush` WebGL + Puppeteer) | Blooming hand-painted watercolor & boiling ink stage above an open interactive hardcover book page (`node render.mjs --clip --audio=<mp3> --out=../out/<slug>.mp4`). |
| `rough_studio` | `rough_studio/` (`rough.js` sketchy vector + boiling lines) | Energetic hand-drawn notebook/comic characters & expressive dialogue skits (`node render.mjs --clip --audio=<mp3> --out=../out/<slug>.mp4`). |
| `zdog_studio` | `zdog_studio/` (`Zdog` pseudo-3D round flat-shaded engine) | Tactile designer-toy 3D props & characters rotating smoothly on word taps (`node render.mjs --clip --audio=<mp3> --out=../out/<slug>.mp4`). |
| `papercraft_studio` | `papercraft_studio/` (`p5.js` textured layered paper cutouts) | Handmade stop-motion paper-cutout characters with drop-shadows and boiling edges (`node render.mjs --clip --audio=<mp3> --out=../out/<slug>.mp4`). |
| `remotion_decode` / `remotion_walkthrough` / `remotion_etymology` | `engine/` (Remotion 4 React/SVG/Canvas @ 60fps) | High-speed 7-character sentence decode challenges, interactive book tap walkthroughs, and radical spotlight morphs (`cd engine && npx remotion render src/index.ts <CompId> ../out/<slug>.mp4 --image-format=jpeg --jpeg-quality=92 --concurrency=4`). |
| `google_flow_hybrid` | `google-flow-ui-video` (`https://flow.google.com/` via Brave port `9223` `~/.brave-flow-mcp`) + `engine/` (Remotion) | **Realistic cinematic B-roll OR rich diffusion-animated 2D/watercolor/anime micro-cuts** (`Strictly NO text` in Flow prompt; postprocessed via `decode_and_qa_clip.py --mode realistic` or `--mode animated_2d` at `1080x1920`), composited in Remotion (`<OffthreadVideo muted>`) with razor-sharp Hanzi, `Roboto Bold` Pinyin, Frame-0 English banner, and `eleven_v3` voiceover! *(Ensure CyberGhost VPN is DISCONNECTED before calling Google Flow.)* |
| `new_web_canvas` | `<new_studio>/` (HTML5 Canvas / SVG / GSAP / Matter.js / Three.js + `render.mjs`) | **EXPLORE Slot:** Whenever `hermes-viral-benchmark` uncovers a compelling new viral visual format, Gemini Carbon builds a lightweight self-contained local studio cloned from `rough_studio/render.mjs`! |

---

## Non-Negotiable Visual Craft & Safe-Zone Checklist (For Gemini Carbon)
1. **TikTok Safe Zone (`1080×1920`):**
   - `top >= 210px` (Frame-0 English Curiosity Hook sits cleanly at `y: 215–265px`).
   - `bottom >= 440px` (Lower-third reading strip / book page sits cleanly in `y: 1080–1440px`, never buried under TikTok caption/handle).
   - `left >= 84px`, `right >= 168px` (never collide with right-rail Like/Comment/Save buttons!).
2. **Typography & Pinyin Integrity:**
   - Hanzi: Crisp high-contrast brush/grotesk (`Noto Sans SC` 900 or `ZCOOL KuaiLe`), zero scale-jump jitter on active word highlight.
   - Pinyin: **Always** use `Roboto Bold` or `Inter Bold` so Unicode tone diacritics (`ā á ǎ à ǚ`) render with exact vowel alignment — never broken fallback glyphs!
3. **Anti-Amateur Visual Craft:**
   - Never draw primitive unstyled stick figures, raw `#FF0000` MS-Paint boxes, or static dead backgrounds. Use textured warm paper (`#F6F2E9`) or rich nocturnal ink (`#0E131F`), layered depth, subtle boiling linework or organic spring physics (`overshoot + settle`), and expressive character eyes/poses on every word beat!
4. **Mandatory Pre-Render Contact Sheet Self-Check:**
   Before handing the MP4 to `hermes-multimodal-critic`, Gemini Carbon MUST render a contact sheet (`node render.mjs --sheet=...` or `npx remotion still`) into `.cache/` and inspect it via `read_file` to fix any overlapping labels, clipped Hanzi, or empty frames immediately.
