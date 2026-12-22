---
name: anime-dialogue-video-generator
description: End-to-end master blueprint and production workflow for generating vertical (9:16) 2D anime conversational dialogue short-form videos in Mandarin for Kanshu. Covers character sheet design, high-energy ElevenLabs voice acting, MiniMax H3 cut-by-cut cloud GPU rendering, stepped 12 FPS anime cadence post-processing, manga speech bubble typography with Pinyin tone diacritics, community research on video models (Kling, DomoAI, Wan Animate), and algorithmic hook retention optimization.
---

# 🌸 Anime Dialogue Video Generator Skill

This skill documents the complete end-to-end architecture, tools, production rules, known bottlenecks, community findings across forums (Reddit, Twitter, YouTube), and algorithmic retention lessons for producing short-form vertical (9:16) 2D anime dialogue videos in 100% Mandarin (e.g. *Chá & Characters* featuring Maya and Jia).

---

## 1. Pipeline Overview & Architecture

The production pipeline is split into 5 decoupled stages:

```
┌─────────────────┐     ┌─────────────────────┐     ┌────────────────────────┐
│  1. SCRIPT &    │ ──> │ 2. AUDIO & SFX      │ ──> │ 3. MINI-MAX H3 / KLING │
│  CHARACTER CONS.│     │    (ElevenLabs v3)  │     │    (GCP Spot A100/L4)  │
└─────────────────┘     └─────────────────────┘     └────────────────────────┘
                                                                 │
                                                                 ▼
┌─────────────────┐     ┌─────────────────────┐     ┌────────────────────────┐
│  5. SOCIAL COPY │ <── │ 4. REMOTION ENGINE  │ <── │ 3b. ANIME CADENCE POST │
│  & METADATA     │     │ (Manga Bubbles+Sync)│     │     (Stepped 12 FPS)   │
└─────────────────┘     └─────────────────────┘     └────────────────────────┘
```

---

## 2. Tools & Infrastructure Available to Us

### A. ElevenLabs (`eleven_v3` / STS)
* **API Endpoint:** `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps`
* **Model:** Must use **`eleven_v3`** (DO NOT use `eleven_multilingual_v2`, as it drops Chinese tone contours and flattens syllables).
* **Character Voice Archetypes:**
  * **Jia (苏佳 - Witty Native Speaker):** Sharp, playful, high-placement head voice, teasing cadence (`GSFvrPXzdN7bQvY4mEAd` / Yuna or custom Seiyuu clone).
  * **Maya (林小雅 - Flustered Chinese Learner):** High-pitched cute panic, expressive squeaks, gasps (`MBGgaJPW6debJHBqQsSJ` / AImee).
* **Acting Prompts & Tagging:**
  * Use brackets for emotional direction: `[high-pitched, energetic anime girl, sharp teasing tone]`.
  * Use punctuation to force pacing: `哇——啊啊啊！！[panicked anime gasp] 摸……摸鱼？！`.
* **Parameter Calibration for Anime Dynamics:**
  * `stability: 0.25 - 0.35` (low stability unlocks vocal cracks, pitch jumps, and theatrical anime inflections; standard 0.50 makes it sound like a boring podcast).
  * `style: 0.65 - 0.85` (boosts stylistic dramatization).

### B. Video Generation Models Landscape & Comparison (Community Findings)
Based on field reports from creator communities (`r/StableDiffusion`, `r/comfyui`, `r/aiwars`, Twitter/X):

| Model | Strengths | Weaknesses | Community Verdict |
| :--- | :--- | :--- | :--- |
| **MiniMax H3 (Hailuo AI)** | Expressive facial acting, strict prompt adherence for character interactions, excellent 2D cel-shading style transfer. | Can introduce sub-pixel warping if not cadence-stepped; requires clean pre-action references. | **Top pick for character dialogue & comedic skits.** |
| **Kling AI (1.5 / 2.0)** | Cinematic camera pans, natural hair/cloth physics, built-in "Omni-Reference" for face consistency, native lip-sync. | Can be stiff with rapid comedy; slower turnarounds via cloud queues. | **Best for action shots & cinematic b-roll.** |
| **DomoAI (Vid2Vid)** | Transforms real acting into anime; 100% solves uncanny motion because human actor controls the timing. | Paid credits add up quickly; slightly less stylistic freedom than direct diffusion. | **Best for rotoscoping live-action skits into anime.** |
| **Wan Animate / AnimateDiff + ControlNet** | Full local ComfyUI control with DW Pose & IP-Adapter; zero API fees. | High technical setup complexity; slower generation times; prone to temporal flicker without multi-pass tuning. | **Best for technical power-users needing precise keyframes.** |
| **Google Veo 2 / Runway Gen-3** | Ultra-high photorealistic fidelity and physical simulation. | Leans too 3D/photorealistic or Pixar-esque; struggles to produce flat 2D Japanese/Chinese anime cel aesthetics. | **Not recommended for pure 2D anime dialogue.** |

### C. Remotion Motion Engine
* **Project Directory:** [`/Users/peterridilla/Documents/fun/kanshu/videos/engine`](file:///Users/peterridilla/Documents/fun/kanshu/videos/engine)
* **Master Scene:** [`MoyuEpisodeComposition.tsx`](file:///Users/peterridilla/Documents/fun/kanshu/videos/engine/src/scenes/MoyuEpisodeComposition.tsx)
* **Bubble Component:** [`AnimeSpeechBubble.tsx`](file:///Users/peterridilla/Documents/fun/kanshu/videos/engine/src/components/AnimeSpeechBubble.tsx)
* **Fonts Preloaded:**
  * Chinese Characters: `ZCOOL KuaiLe` (站酷快乐体 - brush-drawn comic anime typography).
  * Pinyin Tone Diacritics: `Roboto Bold (700)` (flawless Unicode tone diacritic rendering: `ā, á, ǎ, à`).
  * English Subtitles: `Inter Bold (700)`.

---

## 3. What Works vs. What Doesn't Work (Online Community Observations)

### ❌ What Doesn't Work (Common Traps & Failures)
1. **"Text-to-Video" Anime Without an Image Anchor:**
   * Generating anime video directly from text prompts leads to severe character drift (different faces, shifting hairstyles, mutated clothing between cuts).
   * **Consensus:** Always use **Image-to-Video (I2V)** starting with a locked character turn-around or pre-action illustration.
2. **Long, Continuous Generations (>4–5 seconds):**
   * Diffusion models hallucinate after ~4 seconds: limbs melt, hands mutate, or characters dissolve into the background.
   * **Consensus:** Generate strictly in **1.5s to 3.0s micro-cuts** and stitch in post.
3. **Pure AI 24/30 FPS Lip-Syncing (The "Rubbery 3D" Look):**
   * AI interpolates smoothly across all frames, creating an uncanny 3D rubber puppet mouth that anime audiences instantly reject as "AI slop".
   * Hand-drawn anime is animated "on twos" (12 unique drawings per second).
4. **"Full Animation" Fatigue:**
   * Animating every single second of a short video is both cost-prohibitive and visually exhausting.
   * **The 80/20 Rule:** High-performing anime channels animate only **20%–30%** of key dialogue/impact cuts. The remaining 70% uses high-res static art with dynamic camera moves (Ken Burns pans, zooms, parallax shakes, speed lines).

### ✅ What Works (High-Retention Formula)
1. **The 0–2s Pattern Interrupt:**
   * Start on Frame 0 with a visual snap-zoom + a sharp acoustic transient (table slam, whoosh, gasp) within 150ms. Never start with a slow pan or calm breath.
2. **Exaggerated Voice Acting (The Seiyuu Delivery):**
   * Standard AI TTS sounds like an audiobook or podcast—timid, flat, and grounded in chest voice.
   * Anime requires **high-placement head voice, extreme pitch variance, and bright treble attack**.
   * Use lower stability (`0.25–0.35`) in `eleven_v3` with acting tags, or use **Speech-to-Speech (STS)** to drive the cadence with your own voice.
3. **Subtitles in the Lower-Third Reading Zone (60%–75% Screen Height):**
   * >60% of users watch on mute or low volume.
   * Pinned captions must sit directly beneath the character's chin in the mobile user's natural gaze area, using bold comic borders and active word highlights.
4. **Human Direction & Fast Assembly:**
   * Treat AI video models purely as raw clip generators. The pacing, comedic timing, sound effects, and punchlines must be assembled and tightly timed in an editor like Remotion.

---

## 4. Critical Rules & Things to Watch Out For

### Rule 1: Never Put 2D Comic Doodles in Reference Images Fed to H3
* ❌ **DO NOT** include static comic doodles (sweat drops, panic speed-lines, action stars, puff clouds) on reference images.
* **Why:** Diffusion video models treat drawn sweat drops and action stars as **physical solid objects**. The model will pin them frozen on the character's face while the head turns, creating bizarre visual artifacts.
* ✅ **DO:** Feed clean, pre-action character reference illustrations. Let H3 generate authentic physical motion, facial blushes, and eye dynamics.

### Rule 2: Multi-Subject Prompting in Two-Shots (Cut 4 Rule)
* When both characters appear together in a two-shot frame, H3 will attempt to open and animate both characters' mouths simultaneously unless explicitly forbidden in the prompt:
* **Prompt Syntax:**
  ```text
  Speaker Focus: Only <Subject 1> (Jia on the left) speaks. Her mouth opens and articulates speech in 1:1 synchronization with <Audio 1>.
  Listener Motion: <Subject 2> (Maya on the right) does NOT speak; her mouth remains closed in a sheepish pout as she listens and blinks with gentle head nods.
  ```

### Rule 3: MiniMax H3 Prompt Formatting (Natural Language vs API Style)
* ❌ **DO NOT** use structured pseudo-code or JSON-like syntax (e.g., `subject_definitions:`, `- Motion:`). MiniMax H3 was trained on VLM captions, not code blocks. Structured prompts break the model's physical interpolation.
* ❌ **DO NOT** use adjectives like `"fluid motion"`, `"dynamic movement"`, or `"continuous pan"` if you want an anime look. H3 naturally wants to generate 60FPS CGI; if you use these words, it will force perfectly smooth interpolation that cannot be decimated cleanly by FFmpeg into snappy anime poses.
* ✅ **DO** use the professional cinematic formula: `[Camera Shot] + [Subject referencing <Picture 1>] + [Action referencing <Audio 1>] + [Environment] + [Art Style]`.
* ✅ **DO** use limited animation keywords or abrupt verbs to force snappy poses: `"limited animation"`, `"rigid pose-to-pose animation"`, `"gasps suddenly"`, `"violently slaps"`, `"jerks head"`.
* *Example:* `[Medium close-up shot] The young anime woman shown in <Picture 1> wearing a cream cardigan. She leans forward aggressively, violently slapping the table in panic. Her mouth moves in strict 1:1 synchronization with <Audio 1>. They are in a traditional warm teahouse. High-end 2D Japanese anime cel animation, crisp ink contours, rigid pose-to-pose animation.`
* *Pro-Tip:* Always use an "Anti-Lens Stare" prompt (`maintains intense eye contact` or `darts eyes off-camera`) to force micro-expressions.

### Rule 4: The Physics Engine & `shift_video` Config
* **The Problem:** Even with snappy prompt verbs, pure Text-to-Video generation might still output slow, dreamy, smooth motion that ignores your action prompt.
* **The Solution:** You must check the underlying `shift_video` parameter (Temporal Noise Variance) in the API JSON. 
  * `shift_video = 8.0` ("Clean"): Used when you are supplying a LivePortrait *driving video*. It strictly limits frame-to-frame variance, forcing smooth tracking.
  * `shift_video = 12.0` ("High Variance"): Mandatory for pure Text-to-Video (I2V) without a driving video. This unlocks the variance limit, allowing the model to hallucinate the large physical jumps required for sudden anime snaps.

### Rule 5: The "Ghost" Driving Video Conflict
* ❌ **DO NOT** leave old LivePortrait driving videos (`ref_video_0`) in your JSON workflows if you are doing pure Image-to-Video. 
* **Why:** If you feed H3 a driving video of a real human saying Line A, but feed it an audio track of an anime character saying Line B, the multi-modal conflict causes the model to collapse and output a completely static, lifeless video.
* ✅ **DO** use pure I2V JSON templates (`ref_images` + `ref_audios`) when you don't have a perfectly matched driving actor. 

### Rule 6: Authentic Anime Cadence Post-Pass (12 FPS or 8 FPS)
* **Problem:** Raw AI video outputs continuously warp sub-pixels at 24/30 FPS. This produces an uncanny, rubbery 3D CGI morphing look that does not match authentic hand-drawn Japanese/Chinese anime.
* **Solution:** Run an instant `ffmpeg` frame decimation and duplication pass:
  ```bash
  ffmpeg -y -i raw_h3_cut.mp4 -vf "fps=12,fps=24" -c:v libx264 -pix_fmt yuv420p anime_cadence_cut.mp4
  ```
  This snaps mouth openings and fast character gestures to stepped 12 FPS keyframes ("on twos") within a 24 FPS container.
* **The "Slow Drift" Danger:** If the original generation is a very slow, continuous movement (like a slow head turn), 12 FPS will still look too smooth. In this case, you must simulate animation "on threes" by decimating down to 8 FPS:
  ```bash
  ffmpeg -y -i raw_h3_cut.mp4 -vf "fps=8,fps=24" -c:v libx264 -pix_fmt yuv420p anime_cadence_cut.mp4
  ```

### Rule 7: Dynamic Frame Duration Matching
* **Never hardcode generic frame lengths** (e.g. 243 frames).
* Calculate target frames dynamically: `frames = round(duration_seconds * 24)`.
* Padding frames beyond audio duration causes mouth-sync to drift and freezes the character in an awkward loop.

### Rule 7: Spatial Realism & Background Geometry in Keyframes
* ❌ **DO NOT** use the exact same 1:1 background image for both characters when they are talking to each other. It breaks spatial reality and makes it look like they are standing in the exact same spot.
* ✅ **DO** generate opposing background angles for the reference keyframes. If the scene is a dialogue:
  * **Angle A (Jia's shot):** Facing the window, backlit.
  * **Angle B (Maya's shot):** Facing the interior wall, front-lit.
* **Why:** Diffusion models will strictly animate whatever background is in the reference image. You must establish the 3D geometry of the room *before* sending the images to MiniMax H3.

### Rule 8: Mandatory Cloud GPU Video Generation (Do Not Skip)
* ❌ **DO NOT** take the static character keyframes (Stage 1) and feed them directly into the Remotion composition.
* ✅ **DO** execute the `scripts/gcp_cloud_gpu/batch_render_chicu.sh` (or equivalent) to dispatch the keyframes and audio to the MiniMax H3 cloud GPU. You must wait for the cloud rendering to finish and download the resulting `.mp4` files before moving to Stage 4 (Remotion).
* **Why:** The keyframes are merely the starting reference points. Skipping Stage 3 results in a slideshow instead of an animated anime dialogue.

### Rule 9: Re-Use Keyframes for Recurring Camera Angles (Cut 1 vs Cut 5)
* ❌ **DO NOT** generate a completely new keyframe if the camera cuts back to the same character in the same angle (e.g., Maya reacting in Cut 1, and speaking again in Cut 5). This causes their clothing, hair, and background to morph, breaking temporal consistency.
* ✅ **DO** reuse the exact same source keyframe image for H3 generation for any recurring angles. 

### Rule 10: The Double Audio Echo (H3 Native Audio vs Remotion)
* ❌ **DO NOT** play the original ElevenLabs `.mp3` audio simultaneously with the MiniMax H3 `.mp4` video in the Remotion timeline. 
* **Why:** MiniMax H3 natively bakes the reference audio into its generated `.mp4`. Playing both causes a noticeable sound overlap/echo.
* ✅ **DO** mute the video track and keep the pristine `.mp3`, or rely entirely on the `.mp4` audio. Only layer extra non-diegetic SFX (like table slaps) in Remotion.

### Rule 11: Subtitle Alignment Requires ElevenLabs STT (Do Not Guess)
* ❌ **DO NOT** attempt to guess subtitle word timings mathematically or distribute them evenly across the video duration. This causes subtitles to drift out of sync and videos to cut off prematurely.
* ✅ **DO** use the ElevenLabs `with-timestamps` endpoint (Speech-To-Text) to extract the exact millisecond timestamps for every word/character. Feed this `.json` alignment file directly into the Remotion `AnimeSpeechBubble` component for perfect 1:1 synchronization.




---

## 5. Problems Encountered & User Feedback Analysis

| Problem Called Out | Root Cause | Engineering Solution Implemented |
| :--- | :--- | :--- |
| **"Generation looks static/lifeless"** | Old Moyu driving video was left in the Chicu JSON workflow. The conflicting human motion and anime audio caused model collapse. | Stripped `VHS_LoadVideo` from the JSON templates and moved to pure `ref_images` + `ref_audios` architecture. |
| **"Reference Image ignored, output is a random character"** | `MiniMaxH3ReferenceToVideo` node expects dot-notation kwargs (e.g. `ref_images.ref_image_0`), but a standard nested JSON dict was passed. | Formatted the Python workflow builder to explicitly flatten reference arrays into dot-notation strings. |
| **"Prompt generated rigid motion"** | Used `subject_definitions:` and bullet points, confusing the VLM text encoder. | Rewrote prompts into natural, flowing cinematic paragraphs with explicit action verbs (e.g., `chest heaving`). |
| **"Character motion looks like smooth 60 FPS CGI, even with 12 FPS FFmpeg pass"** | Used `"fluid motion"` or `"High dynamic movement"` in the prompt, triggering the model's highest interpolation sub-routines. | Banned those adjectives. Replaced with `"limited animation"`, `"rigid pose-to-pose animation"`, and abrupt action verbs (`"slaps violently"`). |
| **"Pure I2V motion is still too smooth/slow despite snappy prompt verbs"** | The `shift_video` parameter was left at `8.0` (Clean mode, used for driving videos), which clamped the model's temporal variance limit. | Bumped `shift_video` to `12.0` (High Variance mode) to allow the model to hallucinate massive frame-to-frame physical jumps. |
| **"12 FPS FFmpeg pass still looks too smooth on slow head turns"** | Slow, continuous motion divided by 12 frames still yields linearly smooth interpolation. | Simulating animation "on threes" by dropping the FFmpeg decimation to `fps=8,fps=24` for slower cuts. |
| **"Mouth movements look too smooth, not like anime"** | Continuous sub-pixel AI morphing at 24 FPS creates rubbery 3D look. | Decimated motion with `fps=12,fps=24` filter to enforce stepped cel animation on twos. |
| **"Bubble looks like an app UI, not anime"** | Rounded card with speaker names, profile badges, and learner/native tags felt like a software tutorial. | Stripped all UI tags/names; replaced with **4px solid ink outlines (`#18181B`)**, manga drop-shadows, and sharp action tails. |
| **"Pinyin font has broken special characters"** | Comic display fonts lacked native Unicode tone diacritics (`ō, ǎ, ù`), causing misaligned fallback glyphs. | Switched Pinyin to **`Roboto Bold (700)`** with exact diacritic metrics above each vowel. |
| **"Characters jumped in size when spoken"** | Active words had `transform: scale(1.12)` causing jitter. | Locked Hanzi to constant **42px** font size (`ZCOOL KuaiLe`) with zero size variation. |
| **"Bubbles were unnecessarily wide"** | Container used `width: 100%` spreading across 650px. | Changed to `width: fit-content` to tightly wrap the exact dialogue line length. |
| **"Replace chat icon with British flag"** | Generic emoji `💬` looked dated. | Embedded high-contrast SVG **Union Jack (🇬🇧)** badge inside the centered English translation pill. |
| **"Weird word coloring"** | Pre-coloring words before speech caused confusion. | Standardized: **Currently spoken word = Electric Yellow marker (`#FEF08A`)**; **Target Slang (`摸鱼`) = Crimson Red (`#DC2626`)**; All other words = Jet Black ink (`#18181B`). |
| **"Remove outro"** | Outro lengthened video to 29.5s and diluted comedy punchline. | Trimmed composition immediately after Maya's Cut 5 punchline (**22.46s / 538 frames**). |
| **"Voice sounded too timid and real"** | Default ElevenLabs stability and voice selection sounded like a polite podcast, lacking Seiyuu treble bite. | Calibrated voice profile: lowered stability to 0.30, added acting bracket directives, and documented Speech-to-Speech (STS) workflow. |
| **"Cut 1 and Cut 5 are not consistent"** | Generated completely new keyframes for the same camera angle, causing the character's clothing and background to morph. | Reused the exact same keyframe asset for recurring cuts. |
| **"Sound overlap / echo in final video"** | Remotion was playing both the original `.mp3` and the audio baked natively into the H3 `.mp4`. | Muted the duplicate dialogue audio track in Remotion; kept only SFX overlays. |
| **"Subtitles are misaligned and videos cut at the end"** | Guessed word timings mathematically instead of using true STT data. | Pulled precise word-level JSON timings using ElevenLabs `with-timestamps` STT endpoint. |
| **"Top bubble placement caused drop-off"** | `top: 70px` collided with TikTok header tabs and violated mobile reading gaze. | Re-anchored subtitle architecture to the lower-third with upward-pointing tails and top 1-line English hook. |

---

## 6. Algorithmic Retention Architecture (Why the First Video Dropped & How to Win)

### The Empirical Drop-Off Curve Analysis (Chicu Case)
```
0.0s: 100%
1.0s:  62%  (-38% immediate drop)
2.0s:  27%  (-73% catastrophic drop at second 2!)
7.0s:  11%  (Dead in the algorithm)
```

### The 3 Critical Algorithmic Killers & Case Study Fixes:

#### 1. The "Foreign Content" Immediate Swipe
*   **The Problem:** Western TikTok viewers scrolling at high speed hear rapid Mandarin at 0.0s. Without context, they assume it's untranslated foreign content and swipe immediately.
*   **The "Xiaomanyc" Case Study Fix:** Massive language creator Xiaomanyc (6B+ views) beats this by using a permanent, high-contrast English text banner at the top of the screen (e.g., "White guy speaks perfect Mandarin..."). 
*   **Implementation:** Add a Top 1-Line Curiosity Banner (`top: 180px`) like `"WHY CHINESE SAYS 'TOUCHING FISH' 🐟"`. The viewer stays to resolve the English text premise, bypassing the language barrier panic.

#### 2. The "Classroom Lecture" Fatigue
*   **The Problem:** Viewers swipe when they feel like they are in a classroom.
*   **The "Duolingo" Case Study Fix:** Duolingo abandoned traditional "teacher on a whiteboard" content for fast-paced, unhinged comedic skits with their mascot, skyrocketing their engagement rate to 11% (vs 2% industry average).
*   **Implementation:** Don't let characters just stand at a table explaining lore. Frame every video as an aggressive, high-energy comedic skit first, and a language lesson second.

#### 3. Subtitle Friction (The 80% Rule)
*   **The Problem:** Subtitles placed at the top (`y: 70px`) collide with TikTok UI tabs, causing eye strain. Furthermore, 69% of people watch on mute in public.
*   **The "Verizon Media" Case Study Fix:** Studies show viewers are **80% more likely to finish a video** if captions are present and readable.
*   **Implementation:** Use Dual Subtitles (Target language + English) anchored in the direct center/lower-third (`top: 720px - 820px`). This locks the viewer's eyes to the middle of the screen and prevents swipe fatigue.

### The Winning Retention Checklist for Future Dialogue Skits:
* [ ] **Top 1-Line Curiosity Banner (Frame 0–75):** Place a static, high-contrast English headline at `top: 180px`.
* [ ] **Speech Bubbles in Lower Third (`top: 720px - 820px`):** Position bubbles just beneath character chins, with the tail pointing **upward**, directly in the viewer's natural reading gaze.
* [ ] **Piercing Anime Voice Delivery:** Use high-octave, theatrical Seiyuu voice acting (lower ElevenLabs stability to 0.30).
* [ ] **Micro-SFX on First Syllable:** Sync an acoustic transient (table slap, snap zoom whoosh) at `0.00s` to trigger the brain's P300 orienting reflex.
* [ ] **Compressed Pacing:** Keep the full dialogue skit under **12–15 seconds total** so the comedic payoff hits before attention fatigue sets in.

---

## 7. Key File & Artifact Directory Map

- **Master Final Render (V4):**
  [`content/moyu_dialogue/renders/moyu_episode_master.mp4`](file:///Users/peterridilla/Documents/fun/kanshu/videos/content/moyu_dialogue/renders/moyu_episode_master.mp4)
- **Remotion Composition File:**
  [`engine/src/scenes/MoyuEpisodeComposition.tsx`](file:///Users/peterridilla/Documents/fun/kanshu/videos/engine/src/scenes/MoyuEpisodeComposition.tsx)
- **Manga Speech Bubble Component:**
  [`engine/src/components/AnimeSpeechBubble.tsx`](file:///Users/peterridilla/Documents/fun/kanshu/videos/engine/src/components/AnimeSpeechBubble.tsx)
- **Cloud GPU Workflows & Spot Scripts:**
  [`scripts/gcp_cloud_gpu/`](file:///Users/peterridilla/Documents/fun/kanshu/videos/scripts/gcp_cloud_gpu/)
- **Social Media Distribution Package:**
  [`content/moyu_dialogue/SOCIAL_POSTS.md`](file:///Users/peterridilla/Documents/fun/kanshu/videos/content/moyu_dialogue/SOCIAL_POSTS.md)
- **Verification Stills & Walkthrough:**
  [`walkthrough.md`](file:///Users/peterridilla/.gemini/antigravity/brain/c6e7bc4c-4aa8-4c0e-ab96-62ca0cb3959a/walkthrough.md)
