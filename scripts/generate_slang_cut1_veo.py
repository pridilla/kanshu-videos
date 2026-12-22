#!/usr/bin/env python3
import os
import subprocess
import sys
import time
from pathlib import Path
from google import genai
from google.genai import types

PROJECT_ROOT = Path(__file__).resolve().parent.parent
INPUT_IMAGE = Path("/Users/peterridilla/.gemini/antigravity/brain/f1e6e12d-7c68-4356-ace5-6028056cf831/virtual_influencer_base_1790277987381.jpg")
RAW_OUT = PROJECT_ROOT / "content/stolen_slang_influencer/renders/raw_cut1_hook.mp4"
FINAL_OUT = PROJECT_ROOT / "content/stolen_slang_influencer/renders/cut1_hook_final.mp4"
ARTIFACT_DIR = Path("/Users/peterridilla/.gemini/antigravity/brain/f1e6e12d-7c68-4356-ace5-6028056cf831")

def main():
    print("🚀 Initializing Vertex AI client for Veo 3.1 Fast...")
    client = genai.Client(vertexai=True, project="kanshu-492206", location="us-central1")
    
    if not INPUT_IMAGE.exists():
        print(f"❌ Input image not found: {INPUT_IMAGE}")
        sys.exit(1)
        
    with open(INPUT_IMAGE, "rb") as f:
        img_bytes = f.read()
    
    image = types.Image(image_bytes=img_bytes, mime_type="image/jpeg")
    
    prompt = (
        "Vertical 9:16 smartphone selfie video. A 21-year-old female content creator with dark wavy hair, curtain bangs, "
        "and an oversized cream sweatshirt looks directly into the phone camera in her sunlit living room. "
        "She leans slightly toward the lens with an incredulous, amused expression, raising one eyebrow playfully "
        "and gesturing with her hand toward the viewer as if sharing a funny secret. "
        "Her mouth moves expressively and naturally as she speaks directly to the camera: "
        "'Guys, maybe you don't know, but have you ever actually thought about the sentence: Long time no see?'. "
        "Natural handheld smartphone breathing motion, warm morning ambient lighting, cozy indoor plants in background. "
        "Photorealistic 4K UGC creator aesthetic, realistic skin texture, crisp focus."
    )
    
    config = types.GenerateVideosConfig(
        aspect_ratio="9:16",
        duration_seconds=4,
        resolution="720p",
        person_generation="allow_adult",
        negative_prompt="blurry, cartoon, 3d cgi render, plastic skin, deformed hands, extra fingers, jitter, distorted face, glitch, morphing background",
    )
    
    print("🎬 Submitting Veo 3.1 Fast generation request (Cut 1: Hook, 4s, 720p, 9:16)...")
    operation = client.models.generate_videos(
        model="veo-3.1-fast-generate-001",
        prompt=prompt,
        image=image,
        config=config,
    )
    print(f"✔ Request accepted! Operation: {operation.name}")
    print("⏳ Waiting for Veo 3.1 Fast to generate video...")
    
    start_time = time.time()
    while not operation.done:
        elapsed = int(time.time() - start_time)
        print(f"   Generating Cut 1... ({elapsed}s elapsed)")
        time.sleep(10)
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
        
    print("⚙ Standardizing video encoding...")
    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(RAW_OUT),
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(FINAL_OUT)
    ], check=True)
    print(f"✔ Standardized video saved to: {FINAL_OUT}")
    
    artifact_copy = ARTIFACT_DIR / "slang_cut1_hook.mp4"
    subprocess.run(["cp", str(FINAL_OUT), str(artifact_copy)], check=False)
    print(f"✔ Copied output to artifact directory: {artifact_copy}")

if __name__ == "__main__":
    main()
