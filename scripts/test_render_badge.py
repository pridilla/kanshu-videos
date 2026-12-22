from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path

out_dir = Path("content/07_cyberpunk_chengyu/assets/badges")
out_dir.mkdir(parents=True, exist_ok=True)

W, H = 720, 1280
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

# Fonts
font_cmn = "/System/Library/Fonts/Hiragino Sans GB.ttc"
font_latin = "/System/Library/Fonts/Supplemental/Arial.ttf"

font_hanzi = ImageFont.truetype(font_cmn, 68)
font_pinyin = ImageFont.truetype(font_cmn, 32)
font_tag = ImageFont.truetype(font_latin, 18)
font_meaning = ImageFont.truetype(font_latin, 26)
font_breakdown = ImageFont.truetype(font_cmn, 18)

# Badge Dimensions & Position
card_w, card_h = 620, 290
card_x = (W - card_w) // 2
card_y = (H - card_h) // 2 - 40  # Centered slightly above middle

# 1. Dark Glass Card Background with Rounded Corners
card_mask = Image.new("L", (card_w, card_h), 0)
mask_draw = ImageDraw.Draw(card_mask)
radius = 28
mask_draw.rounded_rectangle([0, 0, card_w, card_h], radius=radius, fill=255)

# Card surface: Deep obsidian with high opacity (88%) so bright background neons don't obscure text
card_surf = Image.new("RGBA", (card_w, card_h), (10, 14, 24, 225))
img.paste(card_surf, (card_x, card_y), card_mask)

# 2. Glowing Neon Border (Electric Cyan & Amber)
draw = ImageDraw.Draw(img)
draw.rounded_rectangle(
    [card_x, card_y, card_x + card_w, card_y + card_h],
    radius=radius,
    outline=(56, 189, 248, 180), # Cyan neon
    width=2
)

# 3. Content
# Category Tag
tag_text = "✦  DAILY CHENGYU  ✦"
tag_bbox = font_tag.getbbox(tag_text)
tag_w = tag_bbox[2] - tag_bbox[0]
draw.text((card_x + (card_w - tag_w) // 2, card_y + 24), tag_text, font=font_tag, fill=(245, 158, 11, 230))

# Pinyin with tone marks
pinyin_text = "rì  xīn  yuè  yì"
pin_bbox = font_pinyin.getbbox(pinyin_text)
pin_w = pin_bbox[2] - pin_bbox[0]
draw.text((card_x + (card_w - pin_w) // 2, card_y + 58), pinyin_text, font=font_pinyin, fill=(252, 211, 77, 255))

# Hanzi (Large Bold)
hanzi_text = "日 新 月 异"
hz_bbox = font_hanzi.getbbox(hanzi_text)
hz_w = hz_bbox[2] - hz_bbox[0]
# Subtle text drop shadow
draw.text((card_x + (card_w - hz_w) // 2 + 2, card_y + 104 + 2), hanzi_text, font=font_hanzi, fill=(0, 0, 0, 180))
draw.text((card_x + (card_w - hz_w) // 2, card_y + 104), hanzi_text, font=font_hanzi, fill=(255, 255, 255, 255))

# Separator line
line_y = card_y + 198
draw.line([card_x + 60, line_y, card_x + card_w - 60, line_y], fill=(56, 189, 248, 80), width=1)

# English Definition
mean_text = "Rapid Continuous Transformation"
mean_bbox = font_meaning.getbbox(mean_text)
mean_w = mean_bbox[2] - mean_bbox[0]
draw.text((card_x + (card_w - mean_w) // 2, card_y + 214), mean_text, font=font_meaning, fill=(56, 189, 248, 255))

# Literal Breakdown
lit_text = "日 (day) · 新 (new) · 月 (month) · 异 (change)"
lit_bbox = font_breakdown.getbbox(lit_text)
lit_w = lit_bbox[2] - lit_bbox[0]
draw.text((card_x + (card_w - lit_w) // 2, card_y + 252), lit_text, font=font_breakdown, fill=(148, 163, 184, 230))

test_png = out_dir / "test_badge_1.png"
img.save(test_png)
print(f"Saved test badge to {test_png}")

# Composite onto Cut 1 snapshot to preview contrast
bg = Image.open("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6/veo_cut1_nathan_preview.jpg")
preview = Image.alpha_composite(bg.convert("RGBA"), img)
comp_path = out_dir / "preview_badge_on_nathan.jpg"
preview.convert("RGB").save(comp_path, quality=95)
print(f"Saved composite preview to {comp_path}")
