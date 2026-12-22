# Impostor Grid Studio (`new_web_canvas`)

Museum-grade `1080x1920` `@ 30fps` HTML5 Canvas visual-perception Mahjong tile studio for Kanshu (`mention_app: false` compatible).

## Key Capabilities
- **Tactile 3D Beveled Ivory-and-Jade Mahjong Tiles:** Multi-layer malachite-jade backing, carved bone-ivory lip, specular bevel face, and letterpress-engraved Hanzi glyphs over a procedural emerald-lacquer & woven-linen tabletop.
- **Supersampled (`768x768`, `EM=520`) Bitmap-Verified Stroke Isolation (`src/glyphs.js`):** Measures actual rendered CJK glyph pixels at startup to isolate single difference strokes (`本` root bar, `玉` jewel dot, `土` vs `士` top/bottom horizontal bar widths + animated proportion calipers) with `0.00px` registration drift.
- **Strict TikTok Safe Zone:** All tiles, banners, timers, and cards stay inside `x: 84..912` (`STAGE_CENTER_X = 498`) and `y: 210..1460`.

## Commands
```bash
# 12-tile contact sheet verification
node render.mjs --sheet=0.05,3.8,5.6,8.6,10.4,13.5,15.2,18.2,20.5,25.5,29.1,34.2 --cols=4 --w=360 --out=../content/spot_the_impostor_hanzi_3level/check_sheet.jpg

# High-res zoomed stroke & Pinyin diacritic inspection crops
node render.mjs --reveals --out=../content/spot_the_impostor_hanzi_3level/check_reveals.jpg

# Render final 1080x1920 30fps H.264 MP4 with master audio
node render.mjs --clip --fps=30 --audio=../content/spot_the_impostor_hanzi_3level/audio/master_mix.mp3 --out=../out/spot_the_impostor_hanzi_3level.mp4
```
