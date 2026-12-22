from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import shutil

out_dir = Path("content/07_cyberpunk_chengyu/assets/caption_iteration_tests")
out_dir.mkdir(parents=True, exist_ok=True)
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280

bg_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")
base_frame = Image.open(bg_path).convert("RGBA").resize((W, H))

font_cmn_bold = "/System/Library/Fonts/Hiragino Sans GB.ttc" # index 2 is W6 Bold
font_helv = "/System/Library/Fonts/Helvetica.ttc"             # index 1 is Bold

font_hz_bold = ImageFont.truetype(font_cmn_bold, 70, index=2)
font_pin_bold = ImageFont.truetype(font_cmn_bold, 30, index=2)
font_mean_bold = ImageFont.truetype(font_helv, 28, index=1)
font_top_hook = ImageFont.truetype(font_helv, 20, index=1)

chars = ["日", "新", "月", "异"]
pinyins = ["rì", "xīn", "yuè", "yì"]
meaning = "Rapid Continuous Transformation"
hook_text = "PHRASES YOU'LL NEED ON YOUR TRIP TO CHINA 🇨🇳"

# Helper for drawing Ruby text
def draw_ruby(draw, chars, pinyins, center_x, start_y, font_hz, font_pin, hz_color, pin_color, char_spacing=125):
    total_w = (len(chars) - 1) * char_spacing
    start_x = center_x - total_w // 2
    for i, (ch, py) in enumerate(zip(chars, pinyins)):
        cx = start_x + i * char_spacing
        py_bbox = font_pin.getbbox(py)
        py_w = py_bbox[2] - py_bbox[0]
        draw.text((cx - py_w // 2, start_y), py, font=font_pin, fill=pin_color)
        ch_bbox = font_hz.getbbox(ch)
        ch_w = ch_bbox[2] - ch_bbox[0]
        draw.text((cx - ch_w // 2, start_y + 38), ch, font=font_hz, fill=hz_color)

# Draw Top Hook Banner (Floating near top of screen)
def draw_top_hook(draw, y=140):
    hook_bbox = font_top_hook.getbbox(hook_text)
    hook_w = hook_bbox[2] - hook_bbox[0]
    pill_w = hook_w + 44
    pill_h = 44
    pill_x = (W - pill_w) // 2
    draw.rounded_rectangle(
        [pill_x, y, pill_x + pill_w, y + pill_h],
        radius=22,
        fill=(10, 12, 16, 240),
        outline=(255, 255, 255, 45),
        width=1
    )
    draw.text(((W - hook_w) // 2, y + 10), hook_text, font=font_top_hook, fill=(241, 245, 249, 255))

# ==============================================================================
# OPTION 1: Solid Dark Obsidian + Extra Bold W6 + Top Hook Banner (Recommended)
# - Sleek, cohesive with cyberpunk night cityscapes
# - Extra Bold typography (W6 Hiragino + Bold Helvetica)
# - Clear top hook banner: "PHRASES YOU'LL NEED ON YOUR TRIP TO CHINA"
# ==============================================================================
def render_opt_1():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    # 1. Top Hook
    draw_top_hook(draw, y=140)
    
    # 2. Main Centered Solid Dark Card
    card_w, card_h = 620, 236
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2
    radius = 28
    
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255),
        outline=(255, 255, 255, 50),
        width=1
    )
    
    # Ruby text with Bold W6
    draw_ruby(
        draw, chars, pinyins, W // 2, card_y + 24,
        font_hz=font_hz_bold, font_pin=font_pin_bold,
        hz_color=(255, 255, 255, 255),
        pin_color=(160, 174, 192, 255), # Clean slate silver
        char_spacing=125
    )
    
    # Meaning Bold
    mean_bbox = font_mean_bold.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 166), meaning, font=font_mean_bold, fill=(241, 245, 249, 255))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# OPTION 2: Swapped Colors - Solid White Sticker with Pitch Black Bold Text
# - Inverted: Crisp Solid White background (#FFFFFF)
# - Pure Black typography (#0A0C10)
# - Extreme contrast pop against dark neon backgrounds
# ==============================================================================
def render_opt_2():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    # 1. Top Hook (White capsule with black text)
    hook_bbox = font_top_hook.getbbox(hook_text)
    hook_w = hook_bbox[2] - hook_bbox[0]
    pill_w = hook_w + 44
    pill_h = 44
    pill_x = (W - pill_w) // 2
    draw.rounded_rectangle(
        [pill_x, 140, pill_x + pill_w, 140 + pill_h],
        radius=22,
        fill=(255, 255, 255, 255), # Solid White
        outline=(0, 0, 0, 50),
        width=1
    )
    draw.text(((W - hook_w) // 2, 140 + 10), hook_text, font=font_top_hook, fill=(10, 12, 16, 255))
    
    # 2. Main Centered Solid White Card
    card_w, card_h = 620, 236
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2
    radius = 28
    
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(255, 255, 255, 255), # 100% Solid Pure White
        outline=(0, 0, 0, 40),
        width=1
    )
    
    # Ruby text with pitch black
    draw_ruby(
        draw, chars, pinyins, W // 2, card_y + 24,
        font_hz=font_hz_bold, font_pin=font_pin_bold,
        hz_color=(10, 12, 16, 255),     # Pitch black Hanzi
        pin_color=(75, 85, 99, 255),    # Charcoal Pinyin
        char_spacing=125
    )
    
    # Meaning Bold Charcoal/Black
    mean_bbox = font_mean_bold.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 166), meaning, font=font_mean_bold, fill=(15, 23, 42, 255))
    
    return Image.alpha_composite(img, overlay)

# ==============================================================================
# OPTION 3: Solid Dark with Integrated Top Hook & Cyber Amber Pinyin Accent
# - Single unified card containing the hook in an integrated header bar
# - Pinyin in high-visibility warm amber gold (#FBBF24)
# ==============================================================================
def render_opt_3():
    img = base_frame.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    card_w, card_h = 620, 270
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2
    radius = 28
    
    # Solid dark card
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255),
        outline=(255, 255, 255, 45),
        width=1
    )
    
    # Integrated Header Hook
    font_tag_small = ImageFont.truetype(font_helv, 16, index=1)
    tag = "•  PHRASES FOR YOUR CHINA TRIP  •"
    tag_bbox = font_tag_small.getbbox(tag)
    tag_w = tag_bbox[2] - tag_bbox[0]
    draw.text(((W - tag_w) // 2, card_y + 18), tag, font=font_tag_small, fill=(148, 163, 184, 255))
    
    # Divider
    draw.line([(card_x + 30, card_y + 46), (card_x + card_w - 30, card_y + 46)], fill=(255, 255, 255, 30), width=1)
    
    # Ruby text with gold pinyin
    draw_ruby(
        draw, chars, pinyins, W // 2, card_y + 60,
        font_hz=font_hz_bold, font_pin=font_pin_bold,
        hz_color=(255, 255, 255, 255),
        pin_color=(251, 191, 36, 255), # Cyber Amber Gold
        char_spacing=125
    )
    
    # Meaning Bold
    mean_bbox = font_mean_bold.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 204), meaning, font=font_mean_bold, fill=(241, 245, 249, 255))
    
    return Image.alpha_composite(img, overlay)

img1 = render_opt_1()
img2 = render_opt_2()
img3 = render_opt_3()

img1.convert("RGB").save(out_dir / "option_1_solid_dark_bold_top_hook.jpg", quality=95)
img2.convert("RGB").save(out_dir / "option_2_swapped_white_sticker.jpg", quality=95)
img3.convert("RGB").save(out_dir / "option_3_integrated_header_gold.jpg", quality=95)

shutil.copy(out_dir / "option_1_solid_dark_bold_top_hook.jpg", brain_dir / "option_1_solid_dark_bold_top_hook.jpg")
shutil.copy(out_dir / "option_2_swapped_white_sticker.jpg", brain_dir / "option_2_swapped_white_sticker.jpg")
shutil.copy(out_dir / "option_3_integrated_header_gold.jpg", brain_dir / "option_3_integrated_header_gold.jpg")

print("Rendered all 3 new options successfully!")
