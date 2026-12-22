from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import shutil

out_dir = Path("content/07_cyberpunk_chengyu/assets/caption_iteration_tests")
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280

bg1_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")
bg2_path = Path("content/07_cyberpunk_chengyu/assets/minimalist_tests/qiansimen_frame.jpg")

frame_hk = Image.open(bg1_path).convert("RGBA").resize((W, H))
frame_chq = Image.open(bg2_path).convert("RGBA").resize((W, H))

font_cmn_bold = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

font_hz_bold = ImageFont.truetype(font_cmn_bold, 70, index=2)     # W6 Bold
font_pin_bold = ImageFont.truetype(font_cmn_bold, 30, index=2)    # W6 Bold
font_mean_bold = ImageFont.truetype(font_helv, 28, index=1)       # Helvetica Bold
font_top_hook = ImageFont.truetype(font_helv, 20, index=1)        # Helvetica Bold

chars = ["车", "水", "马", "龙"]
pinyins = ["chē", "shuǐ", "mǎ", "lóng"]
meaning = "Incessant Traffic & City Bustle"
hook_text = "•  PHRASES YOU'LL NEED ON YOUR TRIP TO CHINA  •"

def draw_ruby(draw, chars, pinyins, center_x, start_y, hz_color, pin_color, char_spacing=125):
    total_w = (len(chars) - 1) * char_spacing
    start_x = center_x - total_w // 2
    for i, (ch, py) in enumerate(zip(chars, pinyins)):
        cx = start_x + i * char_spacing
        py_bbox = font_pin_bold.getbbox(py)
        py_w = py_bbox[2] - py_bbox[0]
        draw.text((cx - py_w // 2, start_y), py, font=font_pin_bold, fill=pin_color)
        ch_bbox = font_hz_bold.getbbox(ch)
        ch_w = ch_bbox[2] - ch_bbox[0]
        draw.text((cx - ch_w // 2, start_y + 38), ch, font=font_hz_bold, fill=hz_color)

# Design A: Bold Solid Obsidian with Top Hook Banner
def render_design_dark(bg):
    img = bg.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    # Top Hook Banner
    hook_bbox = font_top_hook.getbbox(hook_text)
    hook_w = hook_bbox[2] - hook_bbox[0]
    pill_w = hook_w + 40
    pill_h = 44
    pill_x = (W - pill_w) // 2
    draw.rounded_rectangle(
        [pill_x, 140, pill_x + pill_w, 140 + pill_h],
        radius=22,
        fill=(10, 12, 16, 245),
        outline=(255, 255, 255, 50),
        width=1
    )
    draw.text(((W - hook_w) // 2, 140 + 10), hook_text, font=font_top_hook, fill=(241, 245, 249, 255))
    
    # Center Card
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
    
    draw_ruby(
        draw, chars, pinyins, W // 2, card_y + 24,
        hz_color=(255, 255, 255, 255),
        pin_color=(160, 174, 192, 255),
        char_spacing=125
    )
    
    mean_bbox = font_mean_bold.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 166), meaning, font=font_mean_bold, fill=(241, 245, 249, 255))
    
    return Image.alpha_composite(img, overlay)

# Design B: Swapped Color (Solid Crisp White Card + Black Bold Typography)
def render_design_white(bg):
    img = bg.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    # Top Hook Banner (Solid White)
    hook_bbox = font_top_hook.getbbox(hook_text)
    hook_w = hook_bbox[2] - hook_bbox[0]
    pill_w = hook_w + 40
    pill_h = 44
    pill_x = (W - pill_w) // 2
    draw.rounded_rectangle(
        [pill_x, 140, pill_x + pill_w, 140 + pill_h],
        radius=22,
        fill=(255, 255, 255, 255),
        outline=(0, 0, 0, 40),
        width=1
    )
    draw.text(((W - hook_w) // 2, 140 + 10), hook_text, font=font_top_hook, fill=(10, 12, 16, 255))
    
    # Center Card (Solid White)
    card_w, card_h = 620, 236
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2
    radius = 28
    
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(255, 255, 255, 255),
        outline=(0, 0, 0, 40),
        width=1
    )
    
    draw_ruby(
        draw, chars, pinyins, W // 2, card_y + 24,
        hz_color=(10, 12, 16, 255),
        pin_color=(75, 85, 99, 255),
        char_spacing=125
    )
    
    mean_bbox = font_mean_bold.getbbox(meaning)
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 166), meaning, font=font_mean_bold, fill=(15, 23, 42, 255))
    
    return Image.alpha_composite(img, overlay)

dark_chq = render_design_dark(frame_chq)
white_chq = render_design_white(frame_chq)

dark_chq.convert("RGB").save(out_dir / "preview_chq_dark_bold.jpg", quality=95)
white_chq.convert("RGB").save(out_dir / "preview_chq_white_bold.jpg", quality=95)

shutil.copy(out_dir / "preview_chq_dark_bold.jpg", brain_dir / "preview_chq_dark_bold.jpg")
shutil.copy(out_dir / "preview_chq_white_bold.jpg", brain_dir / "preview_chq_white_bold.jpg")

print("Rendered Chongqing comparison!")
