# KANSHU PAPERCRAFT ANIMATION: DIRECTORS BRIEF (ISOLATED SETUP)

"You are directing a short, hand-painted papercraft animation short film for Kanshu on the Chinese compound **帮助 (bāngzhù - to help / assist)**.

### CRITICAL ENVIRONMENT INSTRUCTION
Work **EXCLUSIVELY** inside the directory `papercraft_studio/`.
Do **NOT** read, search, or import any files outside `papercraft_studio/`. Everything you need is inside `papercraft_studio/` and described in this brief.

---

### WORKFLOW (Follow `ANIMATION_GUIDE.md`)
1. **Read `papercraft_studio/ANIMATION_GUIDE.md` first.** This is your primary guide for the medium, the animation principles, the timing, and the code API.
2. **Storyboard first:** Plan your shots with clear visual events, reads, and transitions before writing scene code.
3. **Build the scenes:** Implement the drawing functions and shots in `src/scenes/` using pure procedural `paint()` and `inkLine()` with `p5.brush`. Register them into the timeline.
4. **Inspect your work visually:** Render contact sheets (`node render.mjs --sheet=...`) to check your poses, silhouettes, and timing.
5. **Render the final video:** Output to `out/video.mp4` (`node render.mjs --clip --out=out/video.mp4`).

---

### CREATIVE BRIEF: THE STORY OF 帮助 (bāngzhù)
Tell the etymological origin through pure visual storytelling and physical metaphor:

1. **The Core Mystery:** The compound **帮助** (to help / assist).
2. **The Metaphor of 帮 (bāng):**
   - *Origin:* In ancient times, 帮 referred to the reinforced cloth border of a shoe.
   - *Visual:* An artisan stitching a tough woven strip of cloth (`巾`) onto the leather border of a shoe (`邦`), reinforcing it so it will not tear or fall apart. The act of stitching and reinforcing embodies `帮` (protective reinforcement).
3. **The Metaphor of 助 (zhù):**
   - *Origin:* Applying collective physical strength to lift a heavy burden.
   - *Visual:* A colossal stone altar (`且`) being hoisted by multiple figures straining together with rope and muscle power (`力`). Collective physical exertion embodies `助` (joint lifting power).
4. **The Synthesis:** The two physical actions and characters unite: reinforcing support (`帮`) + collective lifting force (`助`) = **帮助** (to help / to assist).

---

### CORE RULES (From `ANIMATION_GUIDE.md`)
- **Handmade & Alive:** Watercolor washes (`wash`, `fill`), ink outlines (`inkLine`), and 12 FPS boiling linework (`BOIL`). Something is always moving.
- **NO TEXT / NO SLIDES / NO CARDS:**
  - **Show it, don't write it.** Absolutely NO lecture cards, NO rectangular framing boxes enclosing the art, NO chapter banners ('CHARACTER 1...'), NO vocabulary definition labels, and NO subtitle/caption bars.
  - The animation fills 100% of the 1080×1920 canvas.
  - The only typographic elements permitted are the Chinese calligraphic characters themselves (`帮`, `助`, `帮助`), integrated organically as living shapes in the scene.
- **Audio:** Audio soundtrack is provided at `assets/bangzhu_soundtrack.mp3` (configured in `render.mjs`).

Be bold, ambitious, and artistic. Make this a beautiful, living piece of animated papercraft."
