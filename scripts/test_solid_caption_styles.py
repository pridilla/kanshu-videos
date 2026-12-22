from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

out_dir = Path("content/07_cyberpunk_chengyu/assets/solid_caption_tests")
out_dir.mkdir(parents=True, exist_ok=True)
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280
bg_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")
base_frame = Image.open(bg_path).convert("RGBA").resize((W, H))

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

hanzi_chars = ["日", "新", "月", "异"]
pinyin_sylls = ["rì", "xīn", "yuè", "yì"]
meaning = "Rapid Continuous Transformation"

# Helper to draw Ruby-aligned Hanzi + Pinyin
def draw_ruby_text(draw, chars, pinyins, center_x, start_y, font_hz, font_pin, hz_color, pin_color, char_spacing=110):
    total_w = (len(chars) - 1) * char_spacing
    start_x = center_x - total_w // 2
    
    # Draw each character and its pinyin centered at the exact same x_center
    for i, (ch, py) in enumerate(zip(chars, pinyins)):
        cx = start_x + i * char_spacing
        
        # Pinyin bbox
        py_bbox = font_pin.getbbox(py)
        py_w = py_bbox[2] - py_bbox[0]
        py_x = cx - py_w // 2
        py_y = start_y
        draw.text((py_x, py_y), py, font=font_pin, fill=pin_color)
        
        # Hanzi bbox
        ch_bbox = font_hz.getbbox(ch)
        ch_w = ch_bbox[2] - ch_bbox[0]
        ch_x = cx - ch_w // 2
        ch_y = start_y + 30
        draw.text((ch_x, ch_y), ch, font=font_hz, fill=hz_color)

# ==============================================================================
# STYLE A: Solid Black Capsule / Pill (Floating in Lower-Third)
# - 100% Solid Pitch Black (#0A0C10 or #000000)
# - Subtle 1px crisp silver/slate outline
# - Ruby-aligned pinyin strictly directly above each Hanzi
# ==============================================================================
def render_style_solid_pill():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    card_w, card_h = 580, 185
    card_x = (W - card_w) // 2
    card_y = 920
    radius = 28
    
    draw = ImageDraw.Draw(overlay)
    # Solid black pill
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255), # 100% SOLID
        outline=(255, 255, 255, 45),
        width=1
    )
    
    font_hz = ImageFont.truetype(font_cmn, 56)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 21)
    
    # Ruby text
    draw_ruby_text(
        draw, hanzi_chars, pinyin_sylls,
        center_x=W // 2,
        start_y=card_y + 22,
        font_hz=font_hz,
        font_pin=font_pin,
        hz_color=(255, 255, 255, 255),
        pin_color=(160, 174, 192, 255),
        char_spacing=115
    )
    
    # Meaning
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 130), meaning, font=font_mean, fill=(226, 232, 240, 255))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# STYLE B: Solid Full-Width Lower-Third Bar (Cinematic TV / News / Film Ticker)
# - Spans 100% across the bottom (Y: 960 to 1280)
# - Pure solid black with crisp 1px top accent line
# - 100% contrast, modern Swiss broadcast design
# ==============================================================================
def render_style_solid_bar():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    bar_y = 960
    # Solid black bar
    draw.rectangle([0, bar_y, W, H], fill=(8, 10, 14, 255)) # 100% SOLID
    # Crisp hairline top line
    draw.line([(0, bar_y), (W, bar_y)], fill=(255, 255, 255, 50), width=1)
    
    font_hz = ImageFont.truetype(font_cmn, 58)
    font_pin = ImageFont.truetype(font_cmn, 22)
    font_mean = ImageFont.truetype(font_helv, 22)
    
    draw_ruby_text(
        draw, hanzi_chars, pinyin_sylls,
        center_x=W // 2,
        start_y=bar_y + 24,
        font_hz=font_hz,
        font_pin=font_pin,
        hz_color=(255, 255, 255, 255),
        pin_color=(160, 174, 192, 255),
        char_spacing=120
    )
    
    # Meaning
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, bar_y + 136), meaning, font=font_mean, fill=(226, 232, 240, 255))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# STYLE C: Solid Compact Tag (Floating Minimalist Rounded Box)
# - 100% Solid Pitch Black with tight padding (height 165px)
# - Slightly smaller radius (16px), very modern geometric
# ==============================================================================
def render_style_solid_compact():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    
    card_w, card_h = 560, 165
    card_x = (W - card_w) // 2
    card_y = 940
    radius = 16
    
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(0, 0, 0, 255), # PURE 100% BLACK
        outline=(255, 255, 255, 40),
        width=1
    )
    
    font_hz = ImageFont.truetype(font_cmn, 54)
    font_pin = ImageFont.truetype(font_cmn, 21)
    font_mean = ImageFont.truetype(font_helv, 20)
    
    draw_ruby_text(
        draw, hanzi_chars, pinyin_sylls,
        center_x=W // 2,
        start_y=card_y + 18,
        font_hz=font_hz,
        font_pin=font_pin,
        hz_color=(255, 255, 255, 255),
        pin_color=(160, 174, 192, 255),
        char_spacing=110
    )
    
    mean_bbox = font_mean.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 118), meaning, font=font_mean, fill=(226, 232, 240, 255))
    
    return Image.alpha_composite(img, overlay)

img_a = render_style_solid_pill()
img_b = render_style_solid_bar()
img_c = render_style_solid_compact()

img_a.convert("RGB").save(out_dir / "solid_opt_a_pill.jpg", quality=95)
img_b.convert("RGB").save(out_dir / "solid_opt_b_bar.jpg", quality=95)
img_c.convert("RGB").save(out_dir / "solid_opt_c_compact.jpg", quality=95)

import shutil
shutil.copy(out_dir / "solid_opt_a_pill.jpg", brain_dir / "solid_opt_a_pill.jpg")
shutil.copy(out_dir / "solid_opt_b_bar.jpg", brain_dir / "solid_opt_b_bar.jpg")
shutil.copy(out_dir / "solid_opt_c_compact.jpg", brain_dir / "solid_opt_c_compact.jpg")

print("Rendered 3 solid background styles successfully!")
