from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path

out_dir = Path("content/07_cyberpunk_chengyu/assets/minimalist_tests")
out_dir.mkdir(parents=True, exist_ok=True)
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280

# Sample frame from Veo cut 1 (Nathan Road)
bg_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")
if not bg_path.exists():
    bg_path.parent.mkdir(parents=True, exist_ok=True)
    import subprocess
    subprocess.run([
        "ffmpeg", "-y", "-ss", "1.0",
        "-i", "content/07_cyberpunk_chengyu/renders_veo/veo_cut1_nathan_road.mp4",
        "-frames:v", "1", "-q:v", "2", str(bg_path)
    ], check=True)

base_frame = Image.open(bg_path).convert("RGBA").resize((W, H))

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

# Design 1: Modern Frosted Glass Pill (Monochrome Titanium)
# Compact, sleek, no tacky neon colors, no "kanshu chengyu" tag, no tiny cluttered breakdown
def render_style_pill(hanzi, pinyin, meaning):
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    font_hz = ImageFont.truetype(font_cmn, 64)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 22)
    
    card_w, card_h = 560, 180
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2 - 30
    radius = 36 # smooth pill shape
    
    # Soft ambient drop shadow
    shadow_mask = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow_mask)
    sdraw.rounded_rectangle(
        [card_x - 6, card_y - 2, card_x + card_w + 6, card_y + card_h + 12],
        radius=radius + 4,
        fill=(0, 0, 0, 180)
    )
    shadow_blur = shadow_mask.filter(ImageFilter.GaussianBlur(16))
    overlay.paste(shadow_blur, (0, 0), shadow_blur)
    
    # Card surface: Deep translucent obsidian glass (78% opacity)
    card_surf = Image.new("RGBA", (card_w, card_h), (12, 14, 20, 200))
    card_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(card_mask).rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)
    overlay.paste(card_surf, (card_x, card_y), card_mask)
    
    # Hairline crisp silver border (ultra subtle 1px)
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        outline=(255, 255, 255, 38),
        width=1
    )
    
    # Typography:
    # 1. Pinyin: Silver / Slate with tracking
    pin_text = pinyin.upper() if False else pinyin
    pin_bbox = font_pin.getbbox(pin_text)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text((card_x + (card_w - pin_w) // 2, card_y + 22), pin_text, font=font_pin, fill=(160, 175, 200, 240))
    
    # 2. Hanzi: Bold crisp white
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    # Subtle black shadow behind Hanzi for pop
    draw.text((card_x + (card_w - hz_w) // 2, card_y + 54 + 2), hanzi, font=font_hz, fill=(0, 0, 0, 120))
    draw.text((card_x + (card_w - hz_w) // 2, card_y + 54), hanzi, font=font_hz, fill=(255, 255, 255, 255))
    
    # 3. Meaning: Soft ivory / white
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text((card_x + (card_w - mean_w) // 2, card_y + 132), meaning, font=font_mean, fill=(226, 232, 240, 230))
    
    final = Image.alpha_composite(img, overlay)
    return final

# Design 2: Borderless Cinema Floating Typography with ambient soft vignette
# Ultra-minimalist Apple / A24 movie style. No box outline at all!
def render_style_floating(hanzi, pinyin, meaning):
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    # Soft horizontal scrim across the center
    center_y = H // 2 - 30
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(scrim)
    sdraw.rectangle([0, center_y - 120, W, center_y + 120], fill=(0, 0, 0, 130))
    scrim_blur = scrim.filter(ImageFilter.GaussianBlur(30))
    overlay.paste(scrim_blur, (0, 0), scrim_blur)
    
    draw = ImageDraw.Draw(overlay)
    font_hz = ImageFont.truetype(font_cmn, 76)
    font_pin = ImageFont.truetype(font_cmn, 24)
    font_mean = ImageFont.truetype(font_helv, 24)
    
    # Pinyin
    pin_bbox = font_pin.getbbox(pinyin)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text(((W - pin_w) // 2, center_y - 65 + 1), pinyin, font=font_pin, fill=(0, 0, 0, 180))
    draw.text(((W - pin_w) // 2, center_y - 65), pinyin, font=font_pin, fill=(203, 213, 225, 230))
    
    # Hanzi
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    draw.text(((W - hz_w) // 2, center_y - 30 + 3), hanzi, font=font_hz, fill=(0, 0, 0, 200))
    draw.text(((W - hz_w) // 2, center_y - 30), hanzi, font=font_hz, fill=(255, 255, 255, 255))
    
    # English
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, center_y + 60 + 1), meaning, font=font_mean, fill=(0, 0, 0, 180))
    draw.text(((W - mean_w) // 2, center_y + 60), meaning, font=font_mean, fill=(241, 245, 249, 240))
    
    final = Image.alpha_composite(img, overlay)
    return final

# Design 3: Modern Minimalist Card with Subtle Accent Line
def render_style_accent_card(hanzi, pinyin, meaning):
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    font_hz = ImageFont.truetype(font_cmn, 64)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 22)
    
    card_w, card_h = 580, 175
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2 - 30
    radius = 20
    
    # Shadow
    shadow_mask = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow_mask)
    sdraw.rounded_rectangle(
        [card_x - 4, card_y - 2, card_x + card_w + 4, card_y + card_h + 10],
        radius=radius + 2,
        fill=(0, 0, 0, 170)
    )
    shadow_blur = shadow_mask.filter(ImageFilter.GaussianBlur(14))
    overlay.paste(shadow_blur, (0, 0), shadow_blur)
    
    # Translucent Dark Glass
    card_surf = Image.new("RGBA", (card_w, card_h), (10, 12, 18, 210))
    card_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(card_mask).rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)
    overlay.paste(card_surf, (card_x, card_y), card_mask)
    
    draw = ImageDraw.Draw(overlay)
    # Subtle top edge highlight
    draw.line([card_x + radius, card_y, card_x + card_w - radius, card_y], fill=(255, 255, 255, 60), width=1)
    
    # Pinyin
    pin_bbox = font_pin.getbbox(pinyin)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text((card_x + (card_w - pin_w) // 2, card_y + 20), pinyin, font=font_pin, fill=(148, 163, 184, 255))
    
    # Hanzi
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    draw.text((card_x + (card_w - hz_w) // 2, card_y + 52), hanzi, font=font_hz, fill=(255, 255, 255, 255))
    
    # Meaning
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text((card_x + (card_w - mean_w) // 2, card_y + 128), meaning, font=font_mean, fill=(241, 245, 249, 230))
    
    final = Image.alpha_composite(img, overlay)
    return final

hanzi = "日 新 月 异"
pinyin = "rì  xīn  yuè  yì"
meaning = "Rapid Continuous Transformation"

img1 = render_style_pill(hanzi, pinyin, meaning)
img2 = render_style_floating(hanzi, pinyin, meaning)
img3 = render_style_accent_card(hanzi, pinyin, meaning)

img1.convert("RGB").save(out_dir / "style_1_frosted_pill.jpg", quality=95)
img2.convert("RGB").save(out_dir / "style_2_floating_cinema.jpg", quality=95)
img3.convert("RGB").save(out_dir / "style_3_minimal_card.jpg", quality=95)

# Also copy to brain dir
for s in ["style_1_frosted_pill.jpg", "style_2_floating_cinema.jpg", "style_3_minimal_card.jpg"]:
    import shutil
    shutil.copy(out_dir / s, brain_dir / s)

print("Rendered 3 styles successfully!")
