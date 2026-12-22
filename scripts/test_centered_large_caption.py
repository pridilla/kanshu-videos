from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

out_dir = Path("content/07_cyberpunk_chengyu/assets/centered_tests")
out_dir.mkdir(parents=True, exist_ok=True)
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280

bg1_path = Path("content/07_cyberpunk_chengyu/assets/test_frames/nathan_frame.jpg")
bg2_path = Path("content/07_cyberpunk_chengyu/assets/minimalist_tests/qiansimen_frame.jpg")

frame_hk = Image.open(bg1_path).convert("RGBA").resize((W, H))
frame_chq = Image.open(bg2_path).convert("RGBA").resize((W, H))

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

# Larger fonts
font_hz = ImageFont.truetype(font_cmn, 68)     # Bold large Hanzi
font_pin = ImageFont.truetype(font_cmn, 30)    # Much larger, clearly readable Pinyin
font_mean = ImageFont.truetype(font_helv, 28)  # Bold/medium large translation

chengyus = [
    {
        "id": 1,
        "chars": ["日", "新", "月", "异"],
        "pinyin": ["rì", "xīn", "yuè", "yì"],
        "meaning": "Rapid Continuous Transformation",
    },
    {
        "id": 2,
        "chars": ["车", "水", "马", "龙"],
        "pinyin": ["chē", "shuǐ", "mǎ", "lóng"],
        "meaning": "Incessant Traffic & City Bustle",
    },
]

card_w, card_h = 620, 230
card_x = (W - card_w) // 2
card_y = (H - card_h) // 2  # EXACTLY CENTERED VERTICALLY
radius = 28

def render_badge(c):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 100% Solid Black / Obsidian Capsule
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255),
        outline=(255, 255, 255, 45),
        width=1
    )
    
    # Ruby alignment
    char_spacing = 125
    total_w = (len(c["chars"]) - 1) * char_spacing
    start_x = (W // 2) - total_w // 2
    
    pin_y = card_y + 24
    hz_y = pin_y + 38
    
    for i, (ch, py) in enumerate(zip(c["chars"], c["pinyin"])):
        cx = start_x + i * char_spacing
        
        # Pinyin syllable exactly centered above Hanzi
        py_bbox = font_pin.getbbox(py)
        py_w = py_bbox[2] - py_bbox[0]
        draw.text((cx - py_w // 2, pin_y), py, font=font_pin, fill=(160, 174, 192, 255))
        
        # Hanzi exactly centered at cx
        ch_bbox = font_hz.getbbox(ch)
        ch_w = ch_bbox[2] - ch_bbox[0]
        draw.text((cx - ch_w // 2, hz_y), ch, font=font_hz, fill=(255, 255, 255, 255))
        
    # Translation centered below
    mean_bbox = font_mean.getbbox(c["meaning"])
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 162), c["meaning"], font=font_mean, fill=(241, 245, 249, 255))
    
    return img

badge1 = render_badge(chengyus[0])
badge2 = render_badge(chengyus[1])

prev1 = Image.alpha_composite(frame_hk, badge1)
prev2 = Image.alpha_composite(frame_chq, badge2)

prev1.convert("RGB").save(out_dir / "preview_centered_hk.jpg", quality=95)
prev2.convert("RGB").save(out_dir / "preview_centered_chq.jpg", quality=95)

import shutil
shutil.copy(out_dir / "preview_centered_hk.jpg", brain_dir / "preview_centered_hk.jpg")
shutil.copy(out_dir / "preview_centered_chq.jpg", brain_dir / "preview_centered_chq.jpg")

print("Rendered centered previews successfully!")
