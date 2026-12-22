from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
import subprocess

out_dir = Path("content/07_cyberpunk_chengyu/assets/caption_research")
out_dir.mkdir(parents=True, exist_ok=True)
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280

# Frame from Nathan Road (Hong Kong neon)
bg_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")
base_frame = Image.open(bg_path).convert("RGBA").resize((W, H))

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

hanzi = "日 新 月 异"
pinyin = "rì  xīn  yuè  yì"
meaning = "Rapid Continuous Transformation"

# ==============================================================================
# STYLE 1: "Cinematic Film Subtitle" (A24 / Cyberpunk Movie / Lower-Third)
# - No floating card! Pure floating typography in the lower third (Y ~ 960).
# - Subtle bottom cinematic gradient vignette (completely invisible to viewer, but creates perfect contrast against neons).
# - Bold white Hanzi with soft deep drop shadow.
# - Clean, elegant silver Pinyin above, Helvetica title below.
# ==============================================================================
def render_style_cinematic():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    # 1. Subtle smooth bottom gradient scrim (from Y=800 to 1200, max alpha 140)
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(scrim)
    for y in range(780, 1200):
        alpha = int(((y - 780) / 420) ** 1.5 * 150)
        sdraw.line([(0, y), (W, y)], fill=(0, 0, 0, alpha))
    overlay.paste(scrim, (0, 0), scrim)
    
    draw = ImageDraw.Draw(overlay)
    
    font_hz = ImageFont.truetype(font_cmn, 64)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 22)
    
    base_y = 960
    
    # Pinyin
    pin_bbox = font_pin.getbbox(pinyin)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text(((W - pin_w) // 2 + 1, base_y + 1), pinyin, font=font_pin, fill=(0, 0, 0, 220))
    draw.text(((W - pin_w) // 2, base_y), pinyin, font=font_pin, fill=(203, 213, 225, 240)) # Slate-silver
    
    # Hanzi
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    hz_y = base_y + 30
    # Soft deep shadow behind Hanzi
    for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2), (-2, 2), (2, 2), (0, 3)]:
        draw.text(((W - hz_w) // 2 + dx, hz_y + dy), hanzi, font=font_hz, fill=(0, 0, 0, 200))
    draw.text(((W - hz_w) // 2, hz_y), hanzi, font=font_hz, fill=(255, 255, 255, 255))
    
    # Meaning
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    mean_y = hz_y + 76
    draw.text(((W - mean_w) // 2 + 1, mean_y + 1), meaning, font=font_mean, fill=(0, 0, 0, 220))
    draw.text(((W - mean_w) // 2, mean_y), meaning, font=font_mean, fill=(241, 245, 249, 230))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# STYLE 2: "Tight Frosted Mini-Pill" (Douyin / Xiaohongshu Modern Tech)
# - Lower-third placement (not center!).
# - Tight, elegant capsule (height only 120px instead of 296px).
# - Frosted dark glass with hairline rim, sits comfortably below main visual action.
# ==============================================================================
def render_style_mini_pill():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    font_hz = ImageFont.truetype(font_cmn, 52)
    font_pin = ImageFont.truetype(font_cmn, 18)
    font_mean = ImageFont.truetype(font_helv, 19)
    
    card_w, card_h = 520, 130
    card_x = (W - card_w) // 2
    card_y = 940
    radius = 24
    
    # Ambient soft shadow
    shadow_mask = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow_mask).rounded_rectangle(
        [card_x - 3, card_y - 2, card_x + card_w + 3, card_y + card_h + 8],
        radius=radius + 2,
        fill=(0, 0, 0, 190)
    )
    shadow_blur = shadow_mask.filter(ImageFilter.GaussianBlur(12))
    overlay.paste(shadow_blur, (0, 0), shadow_blur)
    
    # Translucent obsidian glass
    card_surf = Image.new("RGBA", (card_w, card_h), (12, 14, 20, 210))
    card_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(card_mask).rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)
    overlay.paste(card_surf, (card_x, card_y), card_mask)
    
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        outline=(255, 255, 255, 35),
        width=1
    )
    
    # Line 1: Pinyin
    pin_bbox = font_pin.getbbox(pinyin)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text((card_x + (card_w - pin_w) // 2, card_y + 14), pinyin, font=font_pin, fill=(160, 174, 192, 255))
    
    # Line 2: Hanzi
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    draw.text((card_x + (card_w - hz_w) // 2, card_y + 38), hanzi, font=font_hz, fill=(255, 255, 255, 255))
    
    # Line 3: Meaning
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text((card_x + (card_w - mean_w) // 2, card_y + 98), meaning, font=font_mean, fill=(226, 232, 240, 230))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# STYLE 3: "CapCut Street Stroke / High-Contrast Viral"
# - Zero boxes or backgrounds!
# - Bold white Hanzi with crisp 3px black stroke outline + hard shadow.
# - English in punchy, clean format.
# - High-energy, instantly readable anywhere on screen.
# ==============================================================================
def render_style_stroke():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    font_hz = ImageFont.truetype(font_cmn, 64)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 22)
    
    base_y = 950
    
    # Pinyin with stroke
    pin_bbox = font_pin.getbbox(pinyin)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text(((W - pin_w) // 2, base_y), pinyin, font=font_pin, fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0, 255))
    
    # Hanzi with bold stroke
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    hz_y = base_y + 32
    draw.text(((W - hz_w) // 2, hz_y), hanzi, font=font_hz, fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0, 255))
    
    # Meaning with stroke
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    mean_y = hz_y + 76
    draw.text(((W - mean_w) // 2, mean_y), meaning, font=font_mean, fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0, 255))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# STYLE 4: "Swiss Editorial / Minimalist Left-Anchor"
# - Inspired by high-end design magazines & Japanese typography.
# - Clean vertical accent bar, positioned cleanly in lower third.
# ==============================================================================
def render_style_swiss():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    # Subtle soft backdrop scrim on left
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(scrim)
    sdraw.rectangle([0, 910, W, 1100], fill=(0, 0, 0, 120))
    scrim_blur = scrim.filter(ImageFilter.GaussianBlur(24))
    overlay.paste(scrim_blur, (0, 0), scrim_blur)
    
    draw = ImageDraw.Draw(overlay)
    
    font_hz = ImageFont.truetype(font_cmn, 54)
    font_pin = ImageFont.truetype(font_cmn, 20)
    font_mean = ImageFont.truetype(font_helv, 20)
    
    start_x = 64
    base_y = 940
    
    # Subtle vertical line indicator
    draw.line([(start_x, base_y + 4), (start_x, base_y + 104)], fill=(255, 255, 255, 180), width=2)
    
    text_x = start_x + 18
    # Pinyin
    draw.text((text_x, base_y), pinyin, font=font_pin, fill=(160, 174, 192, 255), stroke_width=1, stroke_fill=(0,0,0,180))
    # Hanzi
    draw.text((text_x, base_y + 26), hanzi, font=font_hz, fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(0,0,0,200))
    # Meaning
    draw.text((text_x, base_y + 86), meaning, font=font_mean, fill=(226, 232, 240, 240), stroke_width=1, stroke_fill=(0,0,0,180))
    
    return Image.alpha_composite(img, overlay)

img1 = render_style_cinematic()
img2 = render_style_mini_pill()
img3 = render_style_stroke()
img4 = render_style_swiss()

img1.convert("RGB").save(out_dir / "style_1_cinematic_subtitle.jpg", quality=95)
img2.convert("RGB").save(out_dir / "style_2_mini_pill.jpg", quality=95)
img3.convert("RGB").save(out_dir / "style_3_capcut_stroke.jpg", quality=95)
img4.convert("RGB").save(out_dir / "style_4_swiss_editorial.jpg", quality=95)

# Copy to brain dir
for f in ["style_1_cinematic_subtitle.jpg", "style_2_mini_pill.jpg", "style_3_capcut_stroke.jpg", "style_4_swiss_editorial.jpg"]:
    import shutil
    shutil.copy(out_dir / f, brain_dir / f)

print("Rendered 4 research styles successfully!")
