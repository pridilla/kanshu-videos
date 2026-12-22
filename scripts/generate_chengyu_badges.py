from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

out_dir = Path("content/07_cyberpunk_chengyu/assets/badges")
out_dir.mkdir(parents=True, exist_ok=True)

W, H = 720, 1280

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"
font_emoji = "/System/Library/Fonts/Apple Color Emoji.ttc"

# Bold fonts
font_hz = ImageFont.truetype(font_cmn, 70, index=2)     # Hiragino W6 Bold
font_pin = ImageFont.truetype(font_cmn, 30, index=2)    # Hiragino W6 Bold
font_mean = ImageFont.truetype(font_helv, 25, index=1)  # Helvetica Bold ALL CAPS
font_top = ImageFont.truetype(font_helv, 20, index=1)   # Helvetica Bold
font_flag = ImageFont.truetype(font_emoji, 26)          # Apple Color Emoji

hook_text = "PHRASES YOU'LL NEED ON YOUR TRIP TO CHINA"

chengyus = [
    {
        "id": 1,
        "chars": ["日", "新", "月", "异"],
        "pinyin": ["rì", "xīn", "yuè", "yì"],
        "meaning": "RAPID CONTINUOUS TRANSFORMATION",
    },
    {
        "id": 2,
        "chars": ["车", "水", "马", "龙"],
        "pinyin": ["chē", "shuǐ", "mǎ", "lóng"],
        "meaning": "INCESSANT TRAFFIC & CITY BUSTLE",
    },
    {
        "id": 3,
        "chars": ["别", "有", "洞", "天"],
        "pinyin": ["bié", "yǒu", "dòng", "tiān"],
        "meaning": "A HIDDEN REALM OF WONDERS",
    },
    {
        "id": 4,
        "chars": ["拔", "地", "而", "起"],
        "pinyin": ["bá", "dì", "ér", "qǐ"],
        "meaning": "RISING TOWERING INTO THE SKY",
    },
    {
        "id": 5,
        "chars": ["风", "生", "水", "起"],
        "pinyin": ["fēng", "shēng", "shuǐ", "qǐ"],
        "meaning": "THRIVING WITH UNSTOPPABLE MOMENTUM",
    }
]

card_w, card_h = 640, 236
card_x = (W - card_w) // 2
card_y = (H - card_h) // 2
radius = 28

char_spacing = 125
pin_y = card_y + 24
hz_y = pin_y + 38

for c in chengyus:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 1. Top Hook Banner with China Flag Emoji (Y = 140)
    t_bbox = font_top.getbbox(hook_text)
    t_w = t_bbox[2] - t_bbox[0]
    emoji_w = 32
    gap = 10
    total_w = emoji_w + gap + t_w
    pill_w = total_w + 40
    pill_h = 44
    pill_x = (W - pill_w) // 2
    pill_y = 140

    draw.rounded_rectangle(
        [pill_x, pill_y, pill_x + pill_w, pill_y + pill_h],
        radius=22,
        fill=(10, 12, 16, 245),
        outline=(255, 255, 255, 50),
        width=1
    )
    start_x = (W - total_w) // 2
    draw.text((start_x, pill_y + 8), "🇨🇳", font=font_flag, embedded_color=True)
    draw.text((start_x + emoji_w + gap, pill_y + 10), hook_text, font=font_top, fill=(241, 245, 249, 255))

    # 2. Main Centered Solid Dark Card
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255),
        outline=(255, 255, 255, 50),
        width=1
    )

    # Ruby alignment: each Pinyin syllable centered directly above each Hanzi
    cw = (len(c["chars"]) - 1) * char_spacing
    sx = (W // 2) - cw // 2

    for i, (ch, py) in enumerate(zip(c["chars"], c["pinyin"])):
        cx = sx + i * char_spacing
        py_bbox = font_pin.getbbox(py)
        py_w = py_bbox[2] - py_bbox[0]
        draw.text((cx - py_w // 2, pin_y), py, font=font_pin, fill=(160, 174, 192, 255))
        ch_bbox = font_hz.getbbox(ch)
        ch_w = ch_bbox[2] - ch_bbox[0]
        draw.text((cx - ch_w // 2, hz_y), ch, font=font_hz, fill=(255, 255, 255, 255))

    # Capitalized Meaning (ALL CAPS)
    mean_bbox = font_mean.getbbox(c["meaning"])
    mean_w = mean_bbox[2] - mean_bbox[0]
    draw.text(((W - mean_w) // 2, card_y + 168), c["meaning"], font=font_mean, fill=(241, 245, 249, 255))

    badge_path = out_dir / f"badge_{c['id']}.png"
    img.save(badge_path)
    print(f"✔ Rendered Badge #{c['id']} -> {badge_path}")

print("🎉 All 5 Badges with Flag Emoji & Capitalized Translation Generated!")
