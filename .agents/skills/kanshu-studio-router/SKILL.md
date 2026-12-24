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
| `google_flow_hybrid` | `google-flow-ui-video` (`https://flow.google.com/` via Brave port `9223` `~/.brave-flow-mcp`) + `engine/` (Remotion) | **Two proven modes:** (1) **Lo-Fi Static iPhone UGC Creator Hook** (Gate 2 PASS `8.6/10` — cheap bedroom/desk front-facing iPhone look, zero cinematic bokeh/grading, 6–9 word mid-thought English hook, trim `~0.45s` pre-roll + `1.00→1.03` scale drift + native captions over neutral hoodie chest), or (2) **Textless realistic/animated B-roll micro-cuts** (`Strictly NO text, NO readable signs/lanterns` in Flow prompt; postprocessed via `decode_and_qa_clip.py` at `1080x1920`), composited in Remotion with razor-sharp Hanzi, `Roboto Bold` Pinyin, and `eleven_v3` Mandarin audio! *(Ensure CyberGhost VPN is DISCONNECTED before calling Google Flow.)* |
| `new_web_canvas` | `<new_studio>/` (HTML5 Canvas / SVG / GSAP / Matter.js / Three.js + `render.mjs`) | **EXPLORE Slot:** Whenever `hermes-viral-benchmark` uncovers a compelling new viral visual format, Gemini Carbon builds a lightweight self-contained local studio cloned from `rough_studio/render.mjs`! |

---

## Non-Negotiable Visual Craft & Safe-Zone Checklist (For Gemini Carbon)
1. **TikTok Safe Zone & Symmetry (`1080×1920`):**
   - `top >= 210px` (Frame-0 English Curiosity Hook sits cleanly at `y: 235–365px`).
   - `bottom >= 440px` (all captions/cards stay strictly `y <= 1410px`, never buried under TikTok caption/handle).
   - **Exact horizontal symmetry (`cx = 540px`):** keep primary cards/subjects inside `x: [180, 900]` (`>= 180px` clear right rail for Like/Comment/Save buttons; never shift cards lopsidedly left).
2. **No Static AI Character Slideshows (Hard Rule):**
   - Never substitute static AI-generated human portraits + Ken Burns push-in for human-acting scenes (grabbing, smashing, sprinting, expressive dialogue) — they fail pairwise against live-motion benchmarks and cause character-identity morphing across cuts.
   - Human-acting/cinematic scenes MUST use real motion video via `google_flow_hybrid`. When running 100% local programmatic studios without Flow, build concepts natively suited to **pure programmatic motion** (tactile objects, typography, calligraphy stroke animation, interactive UI/chat comedy, or stylized boiling-line 2D/3D props — never crude geometric cone/stick-arm humans).
3. **Single Cohesive Visual Medium (Zero Aesthetic Whiplash):**
   - Keep all acts inside **one** unified visual language. Never cut from gritty hand-inked illustrations into flat geometric SVG alleys, sterile beige PowerPoint/SaaS donut dashboards, or stitched-border coupon badges.
   - Eliminate dead voids & freezes: zero static stretches `> 1.0s`, zero multi-second blurred-smudge voids, zero blank dashed wireframe boxes waiting for content, and zero unvoiced Chinese or invented decorative red seals (`印章`).
4. **Typography, Pinyin & Emoji Integrity:**
   - Hanzi: Render featured calligraphy from exact **MakeMeAHanzi `Path2D` vector strokes** (`strokes`/`medians`) with tight natural two-character kerning (`~0.77 × size`).
   - Pinyin: **Always** use precomposed NFC Unicode (`ā á ǎ à ǚ`) in `Roboto Bold`, `Inter Bold`, or `SF Pro Bold` (`>= 44px` on mobile) — never broken fallback glyphs or squint-level sub-labels.
   - **Zero raw Unicode emojis** in headless Chrome (draw all icons, arrows, and badges as crisp 2D vectors).
5. **Mandatory Pre-Render Contact Sheet Self-Check:**
   Before handing the MP4 to `hermes-multimodal-critic`, Gemini Carbon MUST render a 12-tile contact sheet (`node render.mjs --sheet=...`) into `<studio>/out/check/` and inspect it via `read_file` to fix any overlapping labels, laser/text collisions, clip-path wipe leaks, or safe-zone breaches immediately.
