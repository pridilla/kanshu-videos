#!/usr/bin/env python3
import os
import glob
from PIL import Image, ImageOps

def make_transparent_lineart(img_path, target_size=(2000, 2000)):
    raw = Image.open(img_path).convert('L')
    
    # Invert grayscale: white (255) -> 0 alpha, black (0) -> 255 alpha
    table = []
    for i in range(256):
        if i >= 235:
            table.append(0)
        elif i <= 140:
            table.append(255)
        else:
            table.append(int((235 - i) / (235 - 140) * 255))
            
    alpha = raw.point(table, mode='L')
    solid = Image.new('RGBA', raw.size, (15, 23, 42, 255))
    solid.putalpha(alpha)
    
    # Crop to exact visible line art bounding box
    bbox = solid.getbbox()
    if bbox:
        solid = solid.crop(bbox)
    
    w, h = solid.size
    scale = min((target_size[0] * 0.82) / w, (target_size[1] * 0.82) / h)
    new_w, new_h = int(w * scale), int(h * scale)
    base_cat = solid.resize((new_w, new_h), Image.Resampling.LANCZOS)
    return base_cat

def generate_subtle_wobble_frames(base_cat, out_prefix, target_size=(2000, 2000)):
    w, h = base_cat.size
    
    # Frame 1: Original centered
    canvas1 = Image.new('RGBA', target_size, (0, 0, 0, 0))
    canvas1.paste(base_cat, ((target_size[0] - w) // 2, (target_size[1] - h) // 2), base_cat)
    canvas1.save(f"{out_prefix}_f1.png", 'PNG')
    
    # Frame 2: Subtle horizontal stretch / vertical squash (breathing micro-motion), centered
    w2, h2 = int(w * 1.015), int(h * 0.985)
    f2 = base_cat.resize((w2, h2), Image.Resampling.BILINEAR)
    canvas2 = Image.new('RGBA', target_size, (0, 0, 0, 0))
    canvas2.paste(f2, ((target_size[0] - w2) // 2, (target_size[1] - h2) // 2), f2)
    canvas2.save(f"{out_prefix}_f2.png", 'PNG')
    
    # Frame 3: Subtle vertical stretch / horizontal squash, centered
    w3, h3 = int(w * 0.985), int(h * 1.015)
    f3 = base_cat.resize((w3, h3), Image.Resampling.BILINEAR)
    canvas3 = Image.new('RGBA', target_size, (0, 0, 0, 0))
    canvas3.paste(f3, ((target_size[0] - w3) // 2, (target_size[1] - h3) // 2), f3)
    canvas3.save(f"{out_prefix}_f3.png", 'PNG')
    print(f"Generated 3 flipbook frames for: {out_prefix}")

brain_dir = "/Users/peterridilla/.gemini/antigravity/brain/e1bf2c50-467c-458a-a6ac-753adf8193a4"
dest_dir = "/Users/peterridilla/Documents/fun/kanshu/videos/engine/public/cats/jiayou"
os.makedirs(dest_dir, exist_ok=True)

actions = [
    ("cat_hook_base", "cat_hook"),
    ("cat_muscle_base", "cat_muscle"),
    ("cat_mouth_base", "cat_mouth"),
    ("cat_add_base", "cat_add"),
    ("cat_water_base", "cat_water"),
    ("cat_press_base", "cat_press"),
    ("cat_oil_base", "cat_oil"),
    ("cat_jiayou_base", "cat_jiayou"),
]

for src_prefix, out_name in actions:
    matches = glob.glob(f"{brain_dir}/{src_prefix}_*.jpg")
    if matches:
        latest = max(matches, key=os.path.getmtime)
        print(f"Processing {src_prefix} from {latest} -> {out_name}...")
        canvas = make_transparent_lineart(latest)
        generate_subtle_wobble_frames(canvas, f"{dest_dir}/{out_name}")
    else:
        print(f"Warning: No match found for {src_prefix} in {brain_dir}")

print("✅ Finished processing all jiayou cat flipbook frames!")
