from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path

out_dir = Path("content/07_cyberpunk_chengyu/assets/minimalist_tests")
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")
bg_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")

W, H = 720, 1280
base_frame = Image.open(bg_path).convert("RGBA").resize((W, H))

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

# Option A: Modern Titanium Frosted Pill (Apple VisionOS / Swiss minimalist)
# - No tags, no harsh colors, pure silver/white typography
# - Subtle 1px crisp border (rgba 255, 255, 255, 0.18)
# - High legibility on mobile
def render_opt_a(hanzi, pinyin, meaning):
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    font_hz = ImageFont.truetype(font_cmn, 68)
    font_pin = ImageFont.truetype(font_cmn, 24)
    font_mean = ImageFont.truetype(font_helv, 24)
    
    card_w, card_h = 560, 190
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2 - 30
    radius = 32
    
    # Ambient soft shadow
    shadow_mask = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow_mask)
    sdraw.rounded_rectangle(
        [card_x - 4, card_y - 2, card_x + card_w + 4, card_y + card_h + 10],
        radius=radius + 4,
        fill=(0, 0, 0, 200)
    )
    shadow_blur = shadow_mask.filter(ImageFilter.GaussianBlur(14))
    overlay.paste(shadow_blur, (0, 0), shadow_blur)
    
    # Translucent obsidian glass
    card_surf = Image.new("RGBA", (card_w, card_h), (11, 13, 19, 215)) # 84% opacity
    card_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(card_mask).rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)
    overlay.paste(card_surf, (card_x, card_y), card_mask)
    
    draw = ImageDraw.Draw(overlay)
    # Subtle 1px frosted glass rim
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        outline=(255, 255, 255, 35),
        width=1
    )
    
    # Pinyin
    pin_bbox = font_pin.getbbox(pinyin)
    pin_w = pin_bbox[2] - pin_bbox[0]
    draw.text((card_x + (card_w - pin_w) // 2, card_y + 24), pinyin, font=font_pin, fill=(160, 174, 192, 245))
    
    # Hanzi
    hz_bbox = font_hz.getbbox(hanzi)
    hz_w = hz_bbox[2] - hz_bbox[0]
    draw.text((card_x + (card_w - hz_w) // 2, card_y + 58 + 2), hanzi, font=font_hz, fill=(0, 0, 0, 140))
    draw.text((card_x + (card_w - hz_w) // 2, card_y + 58), hanzi, font=font_hz, fill=(255, 255, 255, 255))
    
    # Meaning
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text((card_x + (card_w - mean_w) // 2, card_y + 138), meaning, font=font_mean, fill=(241, 245, 249, 240))
    
    return Image.alpha_composite(img, overlay)

# Option B: Ultra-Compact Minimalist Pill with subtle dot accent
def render_opt_b(hanzi, pinyin, meaning):
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    font_hz = ImageFont.truetype(font_cmn, 64)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 22)
    
    card_w, card_h = 540, 175
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2 - 30
    radius = 24
    
    shadow_mask = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow_mask).rounded_rectangle(
        [card_x - 3, card_y - 2, card_x + card_w + 3, card_y + card_h + 8],
        radius=radius + 2,
        fill=(0, 0, 0, 210)
    )
    shadow_blur = shadow_mask.filter(ImageFilter.GaussianBlur(12))
    overlay.paste(shadow_blur, (0, 0), shadow_blur)
    
    # Obsidian surface
    card_surf = Image.new("RGBA", (card_w, card_h), (9, 11, 16, 225))
    card_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(card_mask).rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)
    overlay.paste(card_surf, (card_x, card_y), card_mask)
    
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        outline=(255, 255, 255, 28),
        width=1
    )
    
    # Combined top line: Pinyin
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
    draw.text((card_x + (card_w - mean_w) // 2, card_y + 128), meaning, font=font_mean, fill=(226, 232, 240, 240))
    
    return Image.alpha_composite(img, overlay)

hanzi = "日 新 月 异"
pinyin = "rì  xīn  yuè  yì"
meaning = "Rapid Continuous Transformation"

opt_a = render_opt_a(hanzi, pinyin, meaning)
opt_b = render_opt_b(hanzi, pinyin, meaning)

opt_a.convert("RGB").save(out_dir / "option_a_titanium_pill.jpg", quality=95)
opt_b.convert("RGB").save(out_dir / "option_b_compact_minimal.jpg", quality=95)

import shutil
shutil.copy(out_dir / "option_a_titanium_pill.jpg", brain_dir / "option_a_titanium_pill.jpg")
shutil.copy(out_dir / "option_b_compact_minimal.jpg", brain_dir / "option_b_compact_minimal.jpg")
print("Rendered Option A & Option B!")
