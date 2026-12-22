from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import subprocess

out_dir = Path("content/07_cyberpunk_chengyu/assets/solid_caption_tests")
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

W, H = 720, 1280

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

font_hz = ImageFont.truetype(font_cmn, 56)
font_pin = ImageFont.truetype(font_cmn, 22)
font_mean = ImageFont.truetype(font_helv, 21)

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
    {
        "id": 3,
        "chars": ["别", "有", "洞", "天"],
        "pinyin": ["bié", "yǒu", "dòng", "tiān"],
        "meaning": "A Hidden Realm of Wonders",
    },
    {
        "id": 4,
        "chars": ["拔", "地", "而", "起"],
        "pinyin": ["bá", "dì", "ér", "qǐ"],
        "meaning": "Rising Towering Into The Sky",
    },
    {
        "id": 5,
        "chars": ["风", "生", "水", "起"],
        "pinyin": ["fēng", "shēng", "shuǐ", "qǐ"],
        "meaning": "Thriving with Unstoppable Momentum",
    }
]

def draw_ruby(draw, chars, pinyins, center_x, start_y, char_spacing=115):
    total_w = (len(chars) - 1) * char_spacing
    start_x = center_x - total_w // 2
    for i, (ch, py) in enumerate(zip(chars, pinyins)):
        cx = start_x + i * char_spacing
        # Pinyin exactly centered above this character
        py_bbox = font_pin.getbbox(py)
        py_w = py_bbox[2] - py_bbox[0]
        draw.text((cx - py_w // 2, start_y), py, font=font_pin, fill=(160, 174, 192, 255))
        # Hanzi exactly centered at cx
        ch_bbox = font_hz.getbbox(ch)
        ch_w = ch_bbox[2] - ch_bbox[0]
        draw.text((cx - ch_w // 2, start_y + 30), ch, font=font_hz, fill=(255, 255, 255, 255))

# Generate Option A badges (Solid Pill)
out_pill_dir = out_dir / "badges_pill"
out_pill_dir.mkdir(exist_ok=True)
for c in chengyus:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    card_w, card_h = 580, 185
    card_x = (W - card_w) // 2
    card_y = 920
    radius = 28
    
    # 100% Solid Dark Obsidian/Black
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255),
        outline=(255, 255, 255, 45),
        width=1
    )
    
    draw_ruby(draw, c["chars"], c["pinyin"], W // 2, card_y + 22)
    
    mean_bbox = font_mean.getbbox(c["meaning"])
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 130), c["meaning"], font=font_mean, fill=(226, 232, 240, 255))
    
    img.save(out_pill_dir / f"badge_{c['id']}.png")

# Generate Option B badges (Solid Edge-to-Edge Bar)
out_bar_dir = out_dir / "badges_bar"
out_bar_dir.mkdir(exist_ok=True)
for c in chengyus:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    bar_y = 960
    draw.rectangle([0, bar_y, W, H], fill=(8, 10, 14, 255))
    draw.line([(0, bar_y), (W, bar_y)], fill=(255, 255, 255, 50), width=1)
    
    draw_ruby(draw, c["chars"], c["pinyin"], W // 2, bar_y + 24, char_spacing=120)
    
    mean_bbox = font_mean.getbbox(c["meaning"])
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, bar_y + 136), c["meaning"], font=font_mean, fill=(226, 232, 240, 255))
    
    img.save(out_bar_dir / f"badge_{c['id']}.png")

print("Generated both solid badge sets!")
