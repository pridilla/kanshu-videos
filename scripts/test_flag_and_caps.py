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
font_emoji = "/System/Library/Fonts/Apple Color Emoji.ttc"

font_hz = ImageFont.truetype(font_cmn_bold, 70, index=2)     # W6 Bold
font_pin = ImageFont.truetype(font_cmn_bold, 30, index=2)    # W6 Bold
font_mean = ImageFont.truetype(font_helv, 25, index=1)       # Helvetica Bold ALL CAPS
font_top = ImageFont.truetype(font_helv, 20, index=1)        # Helvetica Bold
font_flag = ImageFont.truetype(font_emoji, 26)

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
]

card_w, card_h = 640, 236
card_x = (W - card_w) // 2
card_y = (H - card_h) // 2
radius = 28

char_spacing = 125
pin_y = card_y + 24
hz_y = pin_y + 38

def render_preview(bg, c):
    img = bg.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    # 1. Top Hook with China Flag Emoji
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
    
    # 2. Centered Solid Dark Card
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        fill=(10, 12, 16, 255),
        outline=(255, 255, 255, 50),
        width=1
    )
    
    # Ruby text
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
    
    return Image.alpha_composite(img, overlay)

prev1 = render_preview(frame_hk, chengyus[0])
prev2 = render_preview(frame_chq, chengyus[1])

prev1.convert("RGB").save(out_dir / "preview_flag_caps_hk.jpg", quality=95)
prev2.convert("RGB").save(out_dir / "preview_flag_caps_chq.jpg", quality=95)

shutil.copy(out_dir / "preview_flag_caps_hk.jpg", brain_dir / "preview_flag_caps_hk.jpg")
shutil.copy(out_dir / "preview_flag_caps_chq.jpg", brain_dir / "preview_flag_caps_chq.jpg")

print("Rendered flag and caps previews successfully!")
