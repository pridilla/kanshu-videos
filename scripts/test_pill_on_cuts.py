from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
import subprocess

out_dir = Path("content/07_cyberpunk_chengyu/assets/minimalist_tests")
brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")
W, H = 720, 1280

font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_helv = "/System/Library/Fonts/Helvetica.ttc"

def render_badge(base_frame, hanzi, pinyin, meaning):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    font_hz = ImageFont.truetype(font_cmn, 68)
    font_pin = ImageFont.truetype(font_cmn, 24)
    font_mean = ImageFont.truetype(font_helv, 24)
    
    card_w, card_h = 560, 190
    card_x = (W - card_w) // 2
    card_y = (H - card_h) // 2 - 30
    radius = 32
    
    shadow_mask = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow_mask).rounded_rectangle(
        [card_x - 4, card_y - 2, card_x + card_w + 4, card_y + card_h + 10],
        radius=radius + 4,
        fill=(0, 0, 0, 200)
    )
    shadow_blur = shadow_mask.filter(ImageFilter.GaussianBlur(14))
    overlay.paste(shadow_blur, (0, 0), shadow_blur)
    
    card_surf = Image.new("RGBA", (card_w, card_h), (11, 13, 19, 215))
    card_mask = Image.new("L", (card_w, card_h), 0)
    ImageDraw.Draw(card_mask).rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)
    overlay.paste(card_surf, (card_x, card_y), card_mask)
    
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(
        [card_x, card_y, card_x + card_w, card_y + card_h],
        radius=radius,
        outline=(255, 255, 255, 38),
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
    
    return Image.alpha_composite(base_frame, overlay)

# Extract frame 2 (Chongqing)
f2_path = out_dir / "qiansimen_frame.jpg"
subprocess.run([
    "ffmpeg", "-y", "-ss", "1.5",
    "-i", "content/07_cyberpunk_chengyu/renders_veo/veo_cut2_qiansimen.mp4",
    "-frames:v", "1", "-q:v", "2", str(f2_path)
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

base_f2 = Image.open(f2_path).convert("RGBA").resize((W, H))
prev_chq = render_badge(base_f2, "车 水 马 龙", "chē  shuǐ  mǎ  lóng", "Incessant Traffic & City Bustle")
prev_chq.convert("RGB").save(out_dir / "preview_chq_minimalist.jpg", quality=95)
prev_chq.convert("RGB").save(brain_dir / "preview_chq_minimalist.jpg", quality=95)

print("Rendered Chongqing preview!")
