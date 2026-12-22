#!/usr/bin/env python3
import os
import subprocess
import sys
import time
from pathlib import Path
from google import genai
from google.genai import types

PROJECT_ROOT = Path(__file__).resolve().parent.parent
INPUT_IMAGE = Path("/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7/maya_mcu_review_option_a.jpg")
AUDIO_TRACK = PROJECT_ROOT / "content/hot_water_dialogue/cut1_maya_v2.mp3"
RAW_OUT = PROJECT_ROOT / "content/hot_water_dialogue/renders/raw_veo31_cut1.mp4"
STEPPED_OUT = PROJECT_ROOT / "content/hot_water_dialogue/renders/veo31_cut1_stepped_12fps.mp4"
FINAL_MUXED = PROJECT_ROOT / "content/hot_water_dialogue/renders/veo31_cut1_final.mp4"

def main():
    print("🚀 Initializing Vertex AI client for Veo 3.1...")
    client = genai.Client(vertexai=True, project="kanshu-492206", location="us-central1")
    
    with open(INPUT_IMAGE, "rb") as f:
        img_bytes = f.read()
    
    image = types.Image(image_bytes=img_bytes, mime_type="image/jpeg")
    
    prompt = (
        "2D anime animation, Kyoto Animation cel-shading style. Clean crisp hand-drawn line art. "
        "A young woman with a brown ponytail sits at a wooden table in a warm teahouse. "
        "She suffers from a severe feverish headache, blushing bright red on her cheeks. "
        "She winces in distress, shaking her head slightly, and raises her left hand to press her fingers against her temple. "
        "Her mouth articulates naturally as she speaks emotionally in pain: '头好疼，我是不是感冒了？'. "
        "The cozy wooden teahouse background with lanterns and calligraphy scrolls remains completely still and stable. "
        "Fluid 2D keyframe animation, beautiful anime character expression, masterpiece."
    )
    
    config = types.GenerateVideosConfig(
        aspect_ratio="9:16",
        duration_seconds=4,
        person_generation="allow_adult",
        negative_prompt="photorealistic, 3D CGI, live action, real human, realistic skin pores, blurry, deformed hands, extra fingers, floating, morphing, jitter, low quality, glitch",
    )
    
    print("🎬 Submitting Veo 3.1 generation request (duration=4s, aspect_ratio=9:16)...")
    operation = client.models.generate_videos(
        model="veo-3.1-generate-001",
        prompt=prompt,
        image=image,
        config=config,
    )
    print(f"✔ Request accepted! Operation: {operation.name}")
    print("⏳ Waiting for Veo 3.1 to generate video...")
    
    start_time = time.time()
    while not operation.done:
        elapsed = int(time.time() - start_time)
        print(f"   Generating... ({elapsed}s elapsed)")
        time.sleep(15)
        operation = client.operations.get(operation)
        
    print(f"🎉 Operation completed in {int(time.time() - start_time)}s!")
    if operation.error:
        print(f"❌ Operation error: {operation.error}")
        sys.exit(1)
        
    generated_video = operation.response.generated_videos[0]
    RAW_OUT.parent.mkdir(parents=True, exist_ok=True)
    
    if generated_video.video.video_bytes:
        with open(RAW_OUT, "wb") as f:
            f.write(generated_video.video.video_bytes)
        print(f"✔ Saved raw video directly from bytes to: {RAW_OUT}")
    elif generated_video.video.uri:
        uri = generated_video.video.uri
        print(f"⬇ Downloading from URI: {uri}...")
        if uri.startswith("gs://"):
            subprocess.run(["gcloud", "storage", "cp", uri, str(RAW_OUT)], check=True)
        else:
            client.files.download(file=generated_video.video).save(str(RAW_OUT))
        print(f"✔ Saved raw video to: {RAW_OUT}")
        
    # Apply stepped 12 FPS cadence
    print("🎨 Applying stepped 12 FPS anime cadence...")
    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(RAW_OUT),
        "-vf", "fps=12,fps=24",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        str(STEPPED_OUT)
    ], check=True)
    print(f"✔ Stepped 12 FPS saved to: {STEPPED_OUT}")
    
    # Mux dialogue audio
    print("🔊 Muxing dialogue audio...")
    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(STEPPED_OUT),
        "-i", str(AUDIO_TRACK),
        "-c:v", "copy",
        "-c:a", "aac",
        "-shortest",
        str(FINAL_MUXED)
    ], check=True)
    print(f"✔ Final video saved to: {FINAL_MUXED}")
    
    # Copy to artifacts directory
    art_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7")
    subprocess.run(["cp", str(FINAL_MUXED), str(art_dir / "veo31_cut1_final.mp4")], check=False)
    subprocess.run(["cp", str(RAW_OUT), str(art_dir / "raw_veo31_cut1.mp4")], check=False)
    print("✔ Copied outputs to artifact directory!")

if __name__ == "__main__":
    main()
